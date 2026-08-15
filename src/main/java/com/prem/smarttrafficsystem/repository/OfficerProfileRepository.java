package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.OfficerProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OfficerProfileRepository extends JpaRepository<OfficerProfile, Long> {
    Optional<OfficerProfile> findByBadge(String badge);
}
