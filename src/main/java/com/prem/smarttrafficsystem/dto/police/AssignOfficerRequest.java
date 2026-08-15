package com.prem.smarttrafficsystem.dto.police;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AssignOfficerRequest {
    private Long incidentId;
    private Long officerId;
}
