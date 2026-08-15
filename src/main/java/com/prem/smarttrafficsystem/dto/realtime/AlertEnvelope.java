package com.prem.smarttrafficsystem.dto.realtime;

import com.prem.smarttrafficsystem.dto.alert.AlertResponse;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class AlertEnvelope {
    private AlertResponse alert;
}