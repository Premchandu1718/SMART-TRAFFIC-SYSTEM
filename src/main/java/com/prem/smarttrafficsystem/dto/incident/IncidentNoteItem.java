package com.prem.smarttrafficsystem.dto.incident;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class IncidentNoteItem {
    private String text;
    private String addedBy;
    private LocalDateTime timestamp;
}
