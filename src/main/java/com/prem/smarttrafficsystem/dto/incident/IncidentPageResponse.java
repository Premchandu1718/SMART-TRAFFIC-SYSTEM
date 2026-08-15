package com.prem.smarttrafficsystem.dto.incident;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class IncidentPageResponse {
    private List<IncidentResponse> data;
    private long total;
    private int page;
    private int pages;
}
