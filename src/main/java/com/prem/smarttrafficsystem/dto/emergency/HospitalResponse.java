package com.prem.smarttrafficsystem.dto.emergency;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class HospitalResponse {
    private Long id;
    private String name;
    private String address;
    private Double lat;
    private Double lng;
    private String phone;
    private String erStatus;
    private int availableBeds;
    private boolean traumaCapability;
    private List<String> specialties;
    private Double distance;
}
