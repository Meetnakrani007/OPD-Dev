package com.opd.repository;

import com.opd.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PatientRepository extends JpaRepository<Patient, Long> {
    List<Patient> findByNameContainingIgnoreCaseOrPhoneContainingOrderByIdDesc(String name, String phone);
    List<Patient> findAllByOrderByIdDesc();
}
