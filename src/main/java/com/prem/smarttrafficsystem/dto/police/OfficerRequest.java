package com.prem.smarttrafficsystem.dto.police;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class OfficerRequest {
    private String badge;
    private String name;
    private String rank;
    private String phone;
    private String email;
    private String zone;
    private String status;
    private String shift;
}
