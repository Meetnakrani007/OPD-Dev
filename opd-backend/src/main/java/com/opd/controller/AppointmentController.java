package com.opd.controller;

import com.opd.entity.Appointment;
import com.opd.entity.Patient;
import com.opd.repository.AppointmentRepository;
import com.opd.repository.PatientRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = "*")
public class AppointmentController {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;

    public AppointmentController(AppointmentRepository appointmentRepository, PatientRepository patientRepository) {
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
    }

    // List all appointments (newest first)
    @GetMapping
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAllByOrderByAppointmentTimeDesc();
    }

    // List appointments scheduled for today
    @GetMapping("/today")
    public List<Appointment> getTodayAppointments() {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);
        return appointmentRepository.findByAppointmentTimeBetweenOrderByAppointmentTimeAsc(startOfDay, endOfDay);
    }

    // Book a new appointment
    @PostMapping
    public ResponseEntity<?> bookAppointment(@RequestBody Map<String, Object> body) {
        try {
            if (body.get("patientId") == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "patientId is required"));
            }
            Long patientId = Long.valueOf(body.get("patientId").toString());
            Patient patient = patientRepository.findById(patientId).orElse(null);
            if (patient == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Patient not found"));
            }

            String doctorName = body.get("doctorName") != null ? body.get("doctorName").toString().trim() : "";
            if (doctorName.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Doctor name is required"));
            }

            String department = body.get("department") != null ? body.get("department").toString().trim() : "General Medicine";
            if (department.isEmpty()) {
                department = "General Medicine";
            }

            String timeStr = body.get("appointmentTime") != null ? body.get("appointmentTime").toString().trim() : "";
            LocalDateTime appointmentTime = timeStr.isEmpty() ? LocalDateTime.now() : LocalDateTime.parse(timeStr);

            Appointment appointment = new Appointment(patient, doctorName, department, appointmentTime, "SCHEDULED");
            Appointment saved = appointmentRepository.save(appointment);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid appointment data: " + e.getMessage()));
        }
    }

    // Update appointment status (e.g., CANCELLED, SCHEDULED, COMPLETED)
    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Appointment appointment = appointmentRepository.findById(id).orElse(null);
        if (appointment == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Appointment not found"));
        }
        String status = body.get("status");
        if (status == null || status.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Status is required"));
        }
        appointment.setStatus(status.trim().toUpperCase());
        return ResponseEntity.ok(appointmentRepository.save(appointment));
    }
}
