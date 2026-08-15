package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.TripHistory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TripHistoryRepository extends JpaRepository<TripHistory, Long> {
}
