package com.opd.repository;

import com.opd.entity.Consultation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ConsultationRepository extends JpaRepository<Consultation, Long> {
    List<Consultation> findByAppointmentPatientIdOrderByCompletedAtDesc(Long patientId);
    List<Consultation> findAllByOrderByCompletedAtDesc();
    Optional<Consultation> findByAppointmentId(Long appointmentId);
}
