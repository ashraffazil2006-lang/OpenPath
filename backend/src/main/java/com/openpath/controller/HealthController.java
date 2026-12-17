package com.openpath.controller;

import com.openpath.dto.HealthResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;

/**
 * Public health check.
 * It runs "SELECT 1" so it proves both the API and the MySQL connection are working.
 */
@RestController
@RequestMapping("/api/health")
@Tag(name = "Health", description = "Check whether the API and MySQL connection are running")
public class HealthController {

    private final JdbcTemplate jdbcTemplate;

    public HealthController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    @Operation(summary = "Check API and database health (public)")
    public ResponseEntity<HealthResponse> health() {
        String databaseStatus = "UP";
        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        } catch (DataAccessException exception) {
            databaseStatus = "DOWN";
        }

        if (!"UP".equals(databaseStatus)) {
            HealthResponse response = new HealthResponse("DOWN", "OpenPath API", databaseStatus, LocalDateTime.now());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(response);
        }

        HealthResponse response = new HealthResponse("UP", "OpenPath API", databaseStatus, LocalDateTime.now());
        return ResponseEntity.ok(response);
    }
}
