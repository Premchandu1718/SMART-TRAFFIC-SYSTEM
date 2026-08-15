package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.parking.*;
import com.prem.smarttrafficsystem.entity.Parking;
import com.prem.smarttrafficsystem.entity.ParkingBooking;
import com.prem.smarttrafficsystem.entity.ParkingStatus;
import com.prem.smarttrafficsystem.repository.ParkingBookingRepository;
import com.prem.smarttrafficsystem.repository.ParkingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@Service
public class ParkingService {

    private final ParkingRepository parkingRepository;
    private final ParkingBookingRepository parkingBookingRepository;
    private final Random random = new Random();

    public ParkingService(ParkingRepository parkingRepository, ParkingBookingRepository parkingBookingRepository) {
        this.parkingRepository = parkingRepository;
        this.parkingBookingRepository = parkingBookingRepository;
    }

    public List<ParkingLotResponse> getParking() {
        return parkingRepository.findAll().stream()
                .filter(p -> p.getStatus() != ParkingStatus.CLOSED)
                .map(this::toEnrichedResponse)
                .toList();
    }

    public BookParkingResponse bookParking(BookParkingRequest request, Long currentUserId) {
        Parking parking = parkingRepository.findByParkingId(request.getParkingId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Parking not found"));

        Integer available = parking.getCapacity().getAvailable();
        if (available == null || available <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No slots available");
        }

        String bookingId = "PKB-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        char letter = (char) ('A' + random.nextInt(6));
        int number = random.nextInt(50) + 1;
        String slotNumber = letter + String.valueOf(number);

        LocalDateTime from = LocalDateTime.now();
        LocalDateTime to = from.plusHours(request.getDuration());

        parking.getCapacity().setAvailable(Math.max(0, available - 1));

        ParkingBooking booking = new ParkingBooking();
        booking.setUserId(currentUserId);
        booking.setSlotNumber(slotNumber);
        booking.setFrom(from);
        booking.setTo(to);
        booking.setBookingId(bookingId);
        booking.setStatus("active");
        booking.setParking(parking);
        parking.getBookings().add(booking);

        parkingRepository.save(parking);

        double hourlyRate = parking.getPricing().getHourly() != null
                ? parking.getPricing().getHourly().doubleValue() : 30.0;
        double fare = hourlyRate * request.getDuration();

        return new BookParkingResponse(bookingId, slotNumber, parking.getName(), from, to, fare,
                parking.getPricing().getCurrency());
    }

    public List<MyBookingResponse> getMyBookings(Long currentUserId) {
        return parkingBookingRepository.findByUserId(currentUserId).stream()
                .sorted((a, b) -> b.getFrom().compareTo(a.getFrom()))
                .map(b -> new MyBookingResponse(
                        b.getBookingId(), b.getSlotNumber(), b.getFrom(), b.getTo(), b.getStatus(),
                        b.getParking().getName(), b.getParking().getLocation().getAddress(),
                        b.getParking().getPricing().getHourly() != null ? b.getParking().getPricing().getHourly().doubleValue() : 30.0
                ))
                .toList();
    }

    private ParkingLotResponse toEnrichedResponse(Parking p) {
        int total = p.getCapacity().getTotal() != null ? p.getCapacity().getTotal() : 0;
        int baseAvailable = p.getCapacity().getAvailable() != null ? p.getCapacity().getAvailable() : 0;
        int avail = Math.max(0, baseAvailable + (int) Math.floor((random.nextDouble() - 0.5) * 3));

        int occupancyPercent = total > 0 ? Math.round(((float) (total - avail) / total) * 100) : 0;
        String status = avail == 0 ? "full" : avail < 10 ? "filling_fast" : "open";

        return new ParkingLotResponse(
                p.getId(), p.getParkingId(), p.getName(), p.getType().name(),
                p.getLocation().getAddress(), p.getLocation().getCoordinates().getLat(), p.getLocation().getCoordinates().getLng(),
                total, avail, occupancyPercent, status,
                p.getPricing().getHourly() != null ? p.getPricing().getHourly().doubleValue() : 30.0,
                p.getPricing().getDaily() != null ? p.getPricing().getDaily().doubleValue() : 0.0,
                p.getPricing().getCurrency(),
                p.getFacilities().isCctv(), p.getFacilities().isCovered(),
                p.getFacilities().isEvCharging(), p.getFacilities().isAttendant(),
                p.getOperatingHours().getOpen(), p.getOperatingHours().getClose(), p.getOperatingHours().isTwentyFourHours()
        );
    }
}
