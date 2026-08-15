package com.prem.smarttrafficsystem.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class UserAdminResponse {
    private Long id;
    private String name;
    private String email;
    private String role;
    private String department;
    private String phone;
    private boolean isActive;
    private String badge;
    private String vehicleId;
    private String agencyId;
    private LocalDateTime createdAt;
}
