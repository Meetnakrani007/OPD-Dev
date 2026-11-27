package com.opd;

import com.opd.entity.Appointment;
import com.opd.entity.Consultation;
import com.opd.entity.Patient;
import com.opd.repository.AppointmentRepository;
import com.opd.repository.ConsultationRepository;
import com.opd.repository.PatientRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class OpdBackendApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private ConsultationRepository consultationRepository;

    @Test
    void contextLoadsAndSeedDataPresent() {
        assertThat(patientRepository.count()).isGreaterThanOrEqualTo(4);
        assertThat(appointmentRepository.count()).isGreaterThanOrEqualTo(4);
        assertThat(consultationRepository.count()).isGreaterThanOrEqualTo(2);
    }

    @Test
    void shouldRegisterAndSearchPatient() throws Exception {
        String payload = """
                {
                  "name": "Neha Kulkarni",
                  "gender": "Female",
                  "age": 29,
                  "phone": "9812345678"
                }
                """;

        mockMvc.perform(post("/api/patients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Neha Kulkarni"))
                .andExpect(jsonPath("$.id").exists());

        mockMvc.perform(get("/api/patients/search").param("q", "Neha"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Neha Kulkarni"));

        mockMvc.perform(get("/api/patients/search").param("q", "9812345678"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].phone").value("9812345678"));
    }

    @Test
    void shouldBookAppointmentAndRecordConsultation() throws Exception {
        Patient patient = patientRepository.save(new Patient("Amit Shah", "Male", 40, "9900112233"));

        String appointmentJson = """
                {
                  "patientId": %d,
                  "doctorName": "Dr. Aarav Mehta",
                  "department": "General Medicine"
                }
                """.formatted(patient.getId());

        mockMvc.perform(post("/api/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(appointmentJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("SCHEDULED"));

        Appointment booked = appointmentRepository.findAllByOrderByAppointmentTimeDesc().stream()
                .filter(a -> a.getPatient().getId().equals(patient.getId()))
                .findFirst()
                .orElseThrow();

        mockMvc.perform(get("/api/appointments/today"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", hasItem(booked.getId().intValue())));

        String consultationJson = """
                {
                  "appointmentId": %d,
                  "bp": "124/82 mmHg",
                  "temperature": "99.1 F",
                  "pulse": "78 bpm",
                  "notes": "Prescribed Vitamin D and follow-up in 1 week."
                }
                """.formatted(booked.getId());

        mockMvc.perform(post("/api/consultations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(consultationJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.bp").value("124/82 mmHg"));

        // Verify appointment status automatically flipped to COMPLETED
        Appointment updated = appointmentRepository.findById(booked.getId()).orElseThrow();
        assertThat(updated.getStatus()).isEqualTo("COMPLETED");

        // Verify patient consultation history endpoint
        mockMvc.perform(get("/api/consultations/patient/" + patient.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].notes", containsString("Vitamin D")));
    }

    @Test
    void shouldAuthenticateDemoDoctor() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"doctor\",\"password\":\"opd123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.authenticated").value(true));
    }
}
