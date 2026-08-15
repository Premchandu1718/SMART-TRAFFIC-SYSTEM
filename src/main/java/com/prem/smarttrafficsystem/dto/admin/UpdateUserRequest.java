package com.prem.smarttrafficsystem.dto.admin;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateUserRequest {
    private String role;
    private Boolean isActive;
    private String department;
    private String phone;
    private String name;
}
