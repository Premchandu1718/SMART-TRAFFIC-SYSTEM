package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.traffic.*;
import com.prem.smarttrafficsystem.service.TrafficService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/traffic")
public class TrafficController {

    private final TrafficService trafficService;

    public TrafficController(TrafficService trafficService) {
        this.trafficService = trafficService;
    }

    @GetMapping("/live")
    public ResponseEntity<List<TrafficLiveItem>> getLiveTraffic() {
        return ResponseEntity.ok(trafficService.getLiveTraffic());
    }

    @GetMapping("/heatmap")
    public ResponseEntity<List<HeatmapPoint>> getCongestionHeatmap() {
        return ResponseEntity.ok(trafficService.getCongestionHeatmap());
    }

    @GetMapping("/stats")
    public ResponseEntity<TrafficStatsResponse> getStats(@RequestParam(required = false) String period) {
        return ResponseEntity.ok(trafficService.getStats(period));
    }

    @GetMapping("/optimize-route")
    public ResponseEntity<List<RouteOption>> optimizeRoute(@RequestParam(required = false) String from,
                                                              @RequestParam(required = false) String to) {
        return ResponseEntity.ok(trafficService.optimizeRoute(from, to));
    }
}
