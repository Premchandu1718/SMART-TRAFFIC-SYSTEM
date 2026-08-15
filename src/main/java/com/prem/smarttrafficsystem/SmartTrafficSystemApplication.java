package com.prem.smarttrafficsystem;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

// @EnableScheduling was missing — the SchedulingConfig TaskScheduler bean existed
// but nothing was actually running @Scheduled methods without this annotation.
@SpringBootApplication
@EnableScheduling
public class SmartTrafficSystemApplication {

	public static void main(String[] args) {
		SpringApplication.run(SmartTrafficSystemApplication.class, args);
	}

}