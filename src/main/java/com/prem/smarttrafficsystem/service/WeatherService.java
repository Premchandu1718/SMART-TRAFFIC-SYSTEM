package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.weather.ForecastPeriod;
import com.prem.smarttrafficsystem.dto.weather.ForecastResponse;
import com.prem.smarttrafficsystem.dto.weather.WeatherResponse;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

// The original app has no real weather API key configured, so this generates
// plausible synthetic weather data — same "simulation" pattern used elsewhere
// in this app (e.g. passenger stats, schedule delays).
@Service
public class WeatherService {

    private final Random random = new Random();
    private static final String[] CONDITIONS = {"Clear", "Cloudy", "Rainy", "Partly Cloudy", "Overcast"};

    public WeatherResponse getWeather(Double lat, Double lng) {
        String condition = CONDITIONS[random.nextInt(CONDITIONS.length)];
        double temperature = 22 + random.nextDouble() * 12;
        int humidity = 40 + random.nextInt(45);
        double windSpeed = 5 + random.nextDouble() * 20;
        double visibility = condition.equals("Rainy") ? 3 + random.nextDouble() * 4 : 8 + random.nextDouble() * 4;

        return new WeatherResponse(condition, Math.round(temperature * 10) / 10.0, humidity,
                Math.round(windSpeed * 10) / 10.0, Math.round(visibility * 10) / 10.0,
                condition + ", " + Math.round(temperature) + "°C");
    }

    public ForecastResponse getForecast(Double lat, Double lng) {
        List<ForecastPeriod> periods = new ArrayList<>();
        for (int i = 0; i < 5; i++) {
            String condition = CONDITIONS[random.nextInt(CONDITIONS.length)];
            double temp = 20 + random.nextDouble() * 14;
            int precipChance = condition.equals("Rainy") ? 60 + random.nextInt(35) : random.nextInt(30);
            periods.add(new ForecastPeriod((i * 3) + ":00", condition, Math.round(temp * 10) / 10.0, precipChance));
        }
        return new ForecastResponse(periods);
    }
}
