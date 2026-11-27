package com.opd.controller;

import com.opd.entity.Patient;
import com.opd.repository.PatientRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin(origins = "*")
public class PatientController {

    private final PatientRepository patientRepository;

    public PatientController(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    // List all patients or search by name/phone if ?q= is provided
    @GetMapping
    public List<Patient> getPatients(@RequestParam(required = false) String q) {
        if (q != null && !q.trim().isEmpty()) {
            String query = q.trim();
            return patientRepository.findByNameContainingIgnoreCaseOrPhoneContainingOrderByIdDesc(query, query);
        }
        return patientRepository.findAllByOrderByIdDesc();
    }

    // Dedicated search endpoint: GET /api/patients/search?q=...
    @GetMapping("/search")
    public List<Patient> searchPatients(@RequestParam(defaultValue = "") String q) {
        if (q.trim().isEmpty()) {
            return patientRepository.findAllByOrderByIdDesc();
        }
        String query = q.trim();
        return patientRepository.findByNameContainingIgnoreCaseOrPhoneContainingOrderByIdDesc(query, query);
    }

    // Register a new patient
    @PostMapping
    public ResponseEntity<?> createPatient(@RequestBody Patient patient) {
        if (patient.getName() == null || patient.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Patient name is required"));
        }
        if (patient.getPhone() == null || patient.getPhone().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Phone number is required"));
        }
        if (patient.getAge() == null || patient.getAge() < 0 || patient.getAge() > 130) {
            return ResponseEntity.badRequest().body(Map.of("message", "Valid age (0-130) is required"));
        }
        if (patient.getGender() == null || patient.getGender().trim().isEmpty()) {
            patient.setGender("Other");
        }
        Patient saved = patientRepository.save(patient);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // Get single patient by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getPatientById(@PathVariable Long id) {
        return patientRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Patient not found")));
    }
}
