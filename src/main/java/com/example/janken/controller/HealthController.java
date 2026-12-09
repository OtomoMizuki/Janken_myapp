package com.example.janken.controller;

import com.example.janken.service.HealthService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HealthController {
    private final HealthService healthService;

    public HealthController(HealthService healthService) {
        this.healthService = healthService;
    }

    @GetMapping("/api/health")
    public Map<String, String> health() {
        healthService.checkDatabase();
        return Map.of("status", "ok", "database", "connected");
    }
}
