package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.FavoriteRoute;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FavoriteRouteRepository extends JpaRepository<FavoriteRoute, Long> {
}
