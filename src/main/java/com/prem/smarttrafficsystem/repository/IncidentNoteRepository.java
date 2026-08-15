package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.IncidentNote;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IncidentNoteRepository extends JpaRepository<IncidentNote, Long> {
}
