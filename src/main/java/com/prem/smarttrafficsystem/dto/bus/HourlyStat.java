package com.prem.smarttrafficsystem.dto.bus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class HourlyStat {
    private String hour;
    private int passengers;
    private int load;
    private int revenue;
    private boolean isCurrent;
    private boolean isPeak;
}
