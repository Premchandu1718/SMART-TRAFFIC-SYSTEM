package com.prem.smarttrafficsystem.security;

import com.prem.smarttrafficsystem.exception.ErrorResponse;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;

// This runs whenever a request hits a protected endpoint with no valid authentication
// at all (missing token, expired token, malformed token). Without this class, Spring
// Security falls back to a generic 403 with no body our frontend can act on — which
// meant an expired access token silently broke every page instead of triggering the
// frontend's automatic silent-refresh-and-retry flow.
//
// Note: this project runs on Spring Boot 4 / Jackson 3, which renamed its packages
// from com.fasterxml.jackson.* to tools.jackson.* — that's why ObjectMapper is
// imported from tools.jackson.databind here, not the older com.fasterxml path.
@Component
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

    // Injecting Spring's own already-configured ObjectMapper bean, rather than
    // constructing a new one by hand — this guarantees it serializes LocalDateTime
    // (and everything else) exactly the same way every other response in the app
    // already does, with zero extra setup needed here.
    private final ObjectMapper objectMapper;

    public JwtAuthenticationEntryPoint(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response,
                         AuthenticationException authException) throws IOException, ServletException {

        ErrorResponse body = new ErrorResponse(
                HttpStatus.UNAUTHORIZED.value(), "Unauthorized",
                "Authentication required or token expired", "TOKEN_EXPIRED", request.getRequestURI()
        );

        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType("application/json");
        response.getWriter().write(objectMapper.writeValueAsString(body));
    }
}