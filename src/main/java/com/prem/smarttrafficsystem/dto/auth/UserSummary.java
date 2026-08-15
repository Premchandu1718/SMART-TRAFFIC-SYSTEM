package com.prem.smarttrafficsystem.dto.auth;

import com.prem.smarttrafficsystem.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class UserSummary {
    private Long id;
    private String name;
    private String email;
    private Role role;
    private String avatar;
}
