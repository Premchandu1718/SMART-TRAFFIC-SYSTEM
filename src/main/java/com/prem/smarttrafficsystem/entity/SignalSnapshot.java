package com.prem.smarttrafficsystem.entity;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SignalSnapshot {
    @Enumerated(EnumType.STRING)
    private SignalPhase phase = SignalPhase.GREEN;

    private int duration = 30;
}
