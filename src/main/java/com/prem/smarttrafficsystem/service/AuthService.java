package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.auth.*;
import com.prem.smarttrafficsystem.entity.AuditLog;
import com.prem.smarttrafficsystem.entity.Role;
import com.prem.smarttrafficsystem.entity.User;
import com.prem.smarttrafficsystem.repository.AuditLogRepository;
import com.prem.smarttrafficsystem.repository.UserRepository;
import com.prem.smarttrafficsystem.util.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository,
                        AuditLogRepository auditLogRepository,
                        PasswordEncoder passwordEncoder,
                        JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already registered");
        }

        String requestedRole = request.getRole() != null ? request.getRole() : "citizen";
        if (requestedRole.equalsIgnoreCase("admin")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin accounts cannot be self-registered");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.valueOf(requestedRole.toUpperCase()));
        user.setPhone(request.getPhone());
        user.setBadge(request.getBadge());
        user.setVehicleId(request.getVehicleId());
        user.setAgencyId(request.getAgencyId());
        user.setDepartment(request.getDepartment());

        User saved = userRepository.save(user);

        String accessToken = jwtUtil.generateAccessToken(saved.getId(), saved.getRole().name(), saved.getName());
        String refreshToken = jwtUtil.generateRefreshToken(saved.getId());

        saved.setRefreshToken(refreshToken);
        saved.setLastLogin(LocalDateTime.now());
        userRepository.save(saved);

        return new AuthResponse(true, accessToken, refreshToken, toSummary(saved));
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account deactivated. Contact admin.");
        }

        String accessToken = jwtUtil.generateAccessToken(user.getId(), user.getRole().name(), user.getName());
        String refreshToken = jwtUtil.generateRefreshToken(user.getId());

        user.setRefreshToken(refreshToken);
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        AuditLog log = new AuditLog();
        log.setUser(user);
        log.setUserName(user.getName());
        log.setUserRole(user.getRole().name());
        log.setAction("LOGIN");
        log.setEntity("User");
        log.setEntityId(String.valueOf(user.getId()));
        auditLogRepository.save(log);

        return new AuthResponse(true, accessToken, refreshToken, toSummary(user));
    }

    public AccessTokenResponse refreshToken(RefreshTokenRequest request) {
        String token = request.getRefreshToken();
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Refresh token required");
        }
        if (!jwtUtil.validateRefreshToken(token)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token expired");
        }

        Long userId = jwtUtil.extractUserIdFromRefreshToken(token);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));

        if (!token.equals(user.getRefreshToken())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
        }

        String newAccessToken = jwtUtil.generateAccessToken(user.getId(), user.getRole().name(), user.getName());
        return new AccessTokenResponse(newAccessToken);
    }

    public void logout(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        user.setRefreshToken(null);
        userRepository.save(user);
    }

    public UserSummary getMe(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        return toSummary(user);
    }

    public UserSummary updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (request.getName() != null) user.setName(request.getName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getAvatar() != null) user.setAvatar(request.getAvatar());

        User saved = userRepository.save(user);
        return toSummary(saved);
    }

    private UserSummary toSummary(User user) {
        return new UserSummary(user.getId(), user.getName(), user.getEmail(), user.getRole(), user.getAvatar());
    }
}
