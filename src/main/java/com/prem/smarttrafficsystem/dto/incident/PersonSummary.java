package com.prem.smarttrafficsystem.dto.incident;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class PersonSummary {
    private Long id;
    private String name;
    private String role;
    private String badge;
}
