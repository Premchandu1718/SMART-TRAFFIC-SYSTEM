package com.prem.smarttrafficsystem.dto.bus;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DriverRequest {
    private String driverId;
    private String name;
    private String licenseNumber;
    private String phone;
    private String email;
    private String status;
}
