package com.opd.controller;

import com.opd.entity.Appointment;
import com.opd.entity.Consultation;
import com.opd.repository.AppointmentRepository;
import com.opd.repository.ConsultationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/consultations")
@CrossOrigin(origins = "*")
public class ConsultationController {

    private final ConsultationRepository consultationRepository;
    private final AppointmentRepository appointmentRepository;

    public ConsultationController(ConsultationRepository consultationRepository, AppointmentRepository appointmentRepository) {
        this.consultationRepository = consultationRepository;
        this.appointmentRepository = appointmentRepository;
    }

    // View all completed consultations
    @GetMapping
    public List<Consultation> getAllConsultations() {
        return consultationRepository.findAllByOrderByCompletedAtDesc();
    }

    // View completed consultations for a specific patient
    @GetMapping("/patient/{patientId}")
    public List<Consultation> getConsultationsByPatient(@PathVariable Long patientId) {
        return consultationRepository.findByAppointmentPatientIdOrderByCompletedAtDesc(patientId);
    }

    // Save consultation summary and mark appointment COMPLETED
    @PostMapping
    public ResponseEntity<?> saveConsultation(@RequestBody Map<String, Object> body) {
        try {
            if (body.get("appointmentId") == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "appointmentId is required"));
            }
            Long appointmentId = Long.valueOf(body.get("appointmentId").toString());
            Appointment appointment = appointmentRepository.findById(appointmentId).orElse(null);
            if (appointment == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Appointment not found"));
            }

            if (consultationRepository.findByAppointmentId(appointmentId).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Consultation already completed for this appointment"));
            }

            String bp = body.get("bp") != null ? body.get("bp").toString().trim() : "";
            String temperature = body.get("temperature") != null ? body.get("temperature").toString().trim() : "";
            String pulse = body.get("pulse") != null ? body.get("pulse").toString().trim() : "";
            String notes = body.get("notes") != null ? body.get("notes").toString().trim() : "";

            if (bp.isEmpty() || temperature.isEmpty() || notes.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "BP, temperature, and clinical notes are required"));
            }

            Consultation consultation = new Consultation(appointment, bp, temperature, pulse, notes);
            consultation.setCompletedAt(LocalDateTime.now());
            Consultation saved = consultationRepository.save(consultation);

            // Automatically mark the appointment as COMPLETED
            appointment.setStatus("COMPLETED");
            appointmentRepository.save(appointment);

            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error saving consultation: " + e.getMessage()));
        }
    }
}
