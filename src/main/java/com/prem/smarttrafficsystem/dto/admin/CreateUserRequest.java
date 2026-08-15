package com.prem.smarttrafficsystem.dto.admin;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateUserRequest {
    private String name;
    private String email;
    private String password;
    private String role;
    private String department;
    private String phone;
}
