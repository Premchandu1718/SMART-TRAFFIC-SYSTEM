package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.parking.*;
import com.prem.smarttrafficsystem.security.UserDetailsImpl;
import com.prem.smarttrafficsystem.service.ParkingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/parking")
public class ParkingController {

    private final ParkingService parkingService;

    public ParkingController(ParkingService parkingService) {
        this.parkingService = parkingService;
    }

    @GetMapping
    public ResponseEntity<List<ParkingLotResponse>> getParking() {
        return ResponseEntity.ok(parkingService.getParking());
    }

    @PostMapping("/book")
    public ResponseEntity<BookParkingResponse> bookParking(@RequestBody BookParkingRequest request,
                                                             @AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.ok(parkingService.bookParking(request, principal.getUser().getId()));
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<List<MyBookingResponse>> getMyBookings(@AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.ok(parkingService.getMyBookings(principal.getUser().getId()));
    }
}
