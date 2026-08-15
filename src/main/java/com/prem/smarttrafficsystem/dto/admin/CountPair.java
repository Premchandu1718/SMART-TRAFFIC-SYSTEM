package com.prem.smarttrafficsystem.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class CountPair {
    private long total;
    private long active;
}
