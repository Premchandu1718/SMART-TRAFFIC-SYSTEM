package com.prem.smarttrafficsystem.dto.bus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class PassengerStatsResponse {
    private List<HourlyStat> data;
    private LiveStats live;
}
