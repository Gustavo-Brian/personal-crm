package com.personalcrm.contact;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactOccupationRepository extends JpaRepository<ContactOccupation, Long> {

    List<ContactOccupation> findByContactIdOrderByCurrentRoleDescStartDateDescTitleAsc(Long contactId);

    Optional<ContactOccupation> findByIdAndContactId(Long id, Long contactId);
}
