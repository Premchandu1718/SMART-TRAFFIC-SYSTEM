package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.BusRoute;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BusRouteRepository extends JpaRepository<BusRoute, Long> {
    Optional<BusRoute> findByRouteId(String routeId);
}
