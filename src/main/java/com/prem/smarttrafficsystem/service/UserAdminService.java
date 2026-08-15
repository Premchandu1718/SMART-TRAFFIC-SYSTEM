package com.prem.smarttrafficsystem.service;
import java.util.Comparator;

import com.prem.smarttrafficsystem.dto.admin.*;
import com.prem.smarttrafficsystem.entity.Role;
import com.prem.smarttrafficsystem.entity.User;
import com.prem.smarttrafficsystem.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class UserAdminService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserAdminService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserPageResponse getUsers(String role, Boolean isActive, String search, int limit, int page) {
        List<User> filtered = userRepository.findAll().stream()
                .filter(u -> role == null || role.equalsIgnoreCase(u.getRole().name()))
                .filter(u -> isActive == null || u.isActive() == isActive)
                .filter(u -> search == null || search.isBlank()
                        || u.getName().toLowerCase().contains(search.toLowerCase())
                        || u.getEmail().toLowerCase().contains(search.toLowerCase()))
                .sorted(Comparator.comparing(User::getCreatedAt, Comparator.nullsFirst(Comparator.naturalOrder())).reversed())
                .toList();

        long total = filtered.size();
        int fromIndex = Math.min((page - 1) * limit, filtered.size());
        int toIndex = Math.min(fromIndex + limit, filtered.size());
        List<UserAdminResponse> data = filtered.subList(fromIndex, toIndex).stream()
                .map(this::toResponse)
                .toList();

        int pages = (int) Math.ceil((double) total / limit);
        return new UserPageResponse(data, total, page, pages);
    }

    public UserAdminResponse createUser(CreateUserRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole() != null ? Role.valueOf(request.getRole().toUpperCase()) : Role.CITIZEN);
        user.setDepartment(request.getDepartment());
        user.setPhone(request.getPhone());

        return toResponse(userRepository.save(user));
    }

    public UserAdminResponse updateUser(Long id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (request.getRole() != null) user.setRole(Role.valueOf(request.getRole().toUpperCase()));
        if (request.getIsActive() != null) user.setActive(request.getIsActive());
        if (request.getDepartment() != null) user.setDepartment(request.getDepartment());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getName() != null) user.setName(request.getName());

        return toResponse(userRepository.save(user));
    }

    public void resetPassword(Long id, ResetPasswordRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        userRepository.save(user);
    }

    private UserAdminResponse toResponse(User user) {
        return new UserAdminResponse(
                user.getId(), user.getName(), user.getEmail(), user.getRole().name(),
                user.getDepartment(), user.getPhone(), user.isActive(),
                user.getBadge(), user.getVehicleId(), user.getAgencyId(), user.getCreatedAt()
        );
    }
}
