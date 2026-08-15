package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.weather.ForecastResponse;
import com.prem.smarttrafficsystem.dto.weather.WeatherResponse;
import com.prem.smarttrafficsystem.service.WeatherService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/weather")
public class WeatherController {

    private final WeatherService weatherService;

    public WeatherController(WeatherService weatherService) {
        this.weatherService = weatherService;
    }

    @GetMapping
    public ResponseEntity<WeatherResponse> getWeather(@RequestParam(required = false) Double lat,
                                                        @RequestParam(required = false) Double lng) {
        return ResponseEntity.ok(weatherService.getWeather(lat, lng));
    }

    @GetMapping("/forecast")
    public ResponseEntity<ForecastResponse> getForecast(@RequestParam(required = false) Double lat,
                                                          @RequestParam(required = false) Double lng) {
        return ResponseEntity.ok(weatherService.getForecast(lat, lng));
    }
}
