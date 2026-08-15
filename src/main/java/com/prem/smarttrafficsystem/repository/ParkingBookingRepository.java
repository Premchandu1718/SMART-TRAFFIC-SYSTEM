package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.ParkingBooking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ParkingBookingRepository extends JpaRepository<ParkingBooking, Long> {
    Optional<ParkingBooking> findByBookingId(String bookingId);
    List<ParkingBooking> findByUserId(Long userId);
}
