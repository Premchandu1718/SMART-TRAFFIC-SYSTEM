package com.prem.smarttrafficsystem.dto.auth;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
    private String role;
    private String phone;
    private String badge;
    private String vehicleId;
    private String agencyId;
    private String department;
}
