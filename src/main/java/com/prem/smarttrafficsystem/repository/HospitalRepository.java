package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.Hospital;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HospitalRepository extends JpaRepository<Hospital, Long> {
}
