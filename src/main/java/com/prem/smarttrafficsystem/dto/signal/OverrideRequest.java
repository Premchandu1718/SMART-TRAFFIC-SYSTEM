package com.prem.smarttrafficsystem.dto.signal;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class OverrideRequest {
    private String phase;
    private String reason;
    private Integer duration = 120;
}
