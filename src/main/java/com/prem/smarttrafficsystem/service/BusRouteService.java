package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.bus.*;
import com.prem.smarttrafficsystem.entity.*;
import com.prem.smarttrafficsystem.repository.BusRouteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Service
public class BusRouteService {

    private final BusRouteRepository busRouteRepository;
    private final Random random = new Random();

    public BusRouteService(BusRouteRepository busRouteRepository) {
        this.busRouteRepository = busRouteRepository;
    }

    public List<RouteResponse> getRoutes() {
        return busRouteRepository.findAll().stream()
                .filter(BusRoute::isActive)
                .sorted((a, b) -> a.getRouteId().compareTo(b.getRouteId()))
                .map(this::toResponse)
                .toList();
    }

    public RouteResponse getRoute(Long id) {
        BusRoute route = busRouteRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Route not found"));
        return toResponse(route);
    }

    public RouteResponse createRoute(RouteRequest request) {
        BusRoute route = new BusRoute();
        applyRequest(route, request);
        return toResponse(busRouteRepository.save(route));
    }

    public RouteResponse updateRoute(Long id, RouteRequest request) {
        BusRoute route = busRouteRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Route not found"));
        applyRequest(route, request);
        return toResponse(busRouteRepository.save(route));
    }

    public ScheduleResponse getSchedule(Long id) {
        BusRoute route = busRouteRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Route not found"));

        List<ScheduleSlot> schedule = new ArrayList<>();
        String[] start = (route.getFirstDeparture() != null ? route.getFirstDeparture() : "06:00").split(":");
        String[] end = (route.getLastDeparture() != null ? route.getLastDeparture() : "22:00").split(":");

        int currentMin = Integer.parseInt(start[0]) * 60 + Integer.parseInt(start[1]);
        int endMin = Integer.parseInt(end[0]) * 60 + Integer.parseInt(end[1]);
        int freq = route.getFrequency() > 0 ? route.getFrequency() : 15;

        while (currentMin <= endMin) {
            int h = currentMin / 60;
            int m = currentMin % 60;
            boolean onTime = random.nextDouble() > 0.15;
            int delay = (!onTime && random.nextDouble() > 0.85) ? (int) (3 + random.nextDouble() * 10) : 0;

            schedule.add(new ScheduleSlot(
                    String.format("%02d:%02d", h, m),
                    onTime ? "on_time" : "delayed",
                    (int) Math.round(30 + random.nextDouble() * 65),
                    delay
            ));
            currentMin += freq;
        }

        return new ScheduleResponse(toResponse(route), schedule);
    }

    private void applyRequest(BusRoute route, RouteRequest request) {
        if (request.getRouteId() != null) route.setRouteId(request.getRouteId());
        if (request.getName() != null) route.setName(request.getName());
        if (request.getType() != null) route.setType(RouteType.valueOf(request.getType().toUpperCase()));
        if (request.getTotalDistance() != null) route.setTotalDistance(request.getTotalDistance());
        if (request.getEstimatedDuration() != null) route.setEstimatedDuration(request.getEstimatedDuration());
        if (request.getFrequency() != null) route.setFrequency(request.getFrequency());
        if (request.getFirstDeparture() != null) route.setFirstDeparture(request.getFirstDeparture());
        if (request.getLastDeparture() != null) route.setLastDeparture(request.getLastDeparture());
        if (request.getFare() != null) route.setFare(request.getFare());
        if (request.getColor() != null) route.setColor(request.getColor());
        if (request.getIsActive() != null) route.setActive(request.getIsActive());

        if (request.getStops() != null) {
            route.getStops().clear();
            for (RouteStopRequest stopReq : request.getStops()) {
                RouteStop stop = new RouteStop();
                stop.setName(stopReq.getName());
                stop.setCoordinates(new Coordinates(stopReq.getLat(), stopReq.getLng()));
                stop.setDwellTime(stopReq.getDwellTime());
                stop.setStopOrder(stopReq.getStopOrder());
                stop.setRoute(route);
                route.getStops().add(stop);
            }
        }
    }

    private RouteResponse toResponse(BusRoute route) {
        List<RouteStopResponse> stops = route.getStops().stream()
                .map(s -> new RouteStopResponse(s.getId(), s.getName(), s.getCoordinates().getLat(),
                        s.getCoordinates().getLng(), s.getDwellTime(), s.getStopOrder()))
                .toList();

        List<BusSummary> buses = route.getAssignedBuses().stream()
                .map(b -> new BusSummary(b.getId(), b.getBusId(), b.getStatus().name(), b.getCurrentPassengers()))
                .toList();

        return new RouteResponse(
                route.getId(), route.getRouteId(), route.getName(), route.getType().name(), stops,
                route.getTotalDistance(), route.getEstimatedDuration(), route.getFrequency(),
                route.getFirstDeparture(), route.getLastDeparture(), route.getFare(), route.isActive(),
                route.getColor(), buses, route.getCreatedAt(), route.getUpdatedAt()
        );
    }
}
