package com.opd.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    // Lightweight demo login for faculty review (no complex RBAC needed)
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String username = body.getOrDefault("username", "").trim();
        String password = body.getOrDefault("password", "").trim();

        if ((username.equalsIgnoreCase("doctor") || username.equalsIgnoreCase("admin")) && password.equals("opd123")) {
            return ResponseEntity.ok(Map.of(
                    "authenticated", true,
                    "name", username.equalsIgnoreCase("doctor") ? "Dr. Aarav Mehta" : "OPD Desk Staff",
                    "role", username.equalsIgnoreCase("doctor") ? "Senior Physician" : "Receptionist",
                    "department", "General OPD"
            ));
        }

        return ResponseEntity.status(401).body(Map.of(
                "authenticated", false,
                "message", "Invalid credentials. Use doctor / opd123"
        ));
    }
}
