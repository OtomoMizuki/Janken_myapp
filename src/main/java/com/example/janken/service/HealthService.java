package com.example.janken.service;

import com.example.janken.mapper.HealthMapper;
import org.springframework.stereotype.Service;

@Service
public class HealthService {
    private final HealthMapper healthMapper;

    public HealthService(HealthMapper healthMapper) {
        this.healthMapper = healthMapper;
    }

    public void checkDatabase() {
        healthMapper.checkDatabase();
    }
}
