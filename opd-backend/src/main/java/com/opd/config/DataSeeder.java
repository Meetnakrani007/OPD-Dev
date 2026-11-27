package com.opd.config;

import com.opd.entity.Appointment;
import com.opd.entity.Consultation;
import com.opd.entity.Patient;
import com.opd.repository.AppointmentRepository;
import com.opd.repository.ConsultationRepository;
import com.opd.repository.PatientRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedDatabase(
            PatientRepository patientRepo,
            AppointmentRepository appointmentRepo,
            ConsultationRepository consultationRepo) {
        return args -> {
            if (patientRepo.count() > 0) {
                return;
            }

            Patient p1 = patientRepo.save(new Patient("Rohan Patel", "Male", 34, "9876543210"));
            Patient p2 = patientRepo.save(new Patient("Priya Sharma", "Female", 28, "9825011223"));
            Patient p3 = patientRepo.save(new Patient("Karan Verma", "Male", 46, "9911223344"));
            Patient p4 = patientRepo.save(new Patient("Ananya Desai", "Female", 61, "9898776655"));

            LocalDate today = LocalDate.now();

            Appointment a1 = appointmentRepo.save(new Appointment(
                    p1, "Dr. Aarav Mehta", "General Medicine",
                    LocalDateTime.of(today, LocalTime.of(9, 30)), "COMPLETED"));

            Appointment a2 = appointmentRepo.save(new Appointment(
                    p2, "Dr. Sneha Kapoor", "ENT",
                    LocalDateTime.of(today, LocalTime.of(10, 15)), "COMPLETED"));

            appointmentRepo.save(new Appointment(
                    p3, "Dr. Aarav Mehta", "General Medicine",
                    LocalDateTime.of(today, LocalTime.of(11, 30)), "SCHEDULED"));

            appointmentRepo.save(new Appointment(
                    p4, "Dr. Vikram Joshi", "Cardiology",
                    LocalDateTime.of(today, LocalTime.of(14, 0)), "SCHEDULED"));

            consultationRepo.save(new Consultation(
                    a1, "118/78 mmHg", "98.4 °F", "72 bpm",
                    "Mild seasonal viral fever. Advised hydration, rest, and Paracetamol 500mg SOS for 3 days."));

            consultationRepo.save(new Consultation(
                    a2, "112/74 mmHg", "98.6 °F", "76 bpm",
                    "Allergic rhinitis with mild throat irritation. Prescribed Cetirizine 10mg once daily at bedtime."));
        };
    }
}
