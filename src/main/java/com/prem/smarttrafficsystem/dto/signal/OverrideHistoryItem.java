package com.prem.smarttrafficsystem.dto.signal;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class OverrideHistoryItem {
    private String signalId;
    private String signalName;
    private String phase;
    private String by;
    private String reason;
    private LocalDateTime at;
    private LocalDateTime until;
}
