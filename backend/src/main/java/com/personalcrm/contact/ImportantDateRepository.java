package com.personalcrm.contact;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ImportantDateRepository extends JpaRepository<ImportantDate, Long> {

    List<ImportantDate> findByContactIdOrderByDateAscTitleAsc(Long contactId);

    long countByContactOwnerId(Long ownerId);

    List<ImportantDate> findByContactOwnerIdOrderByDateAscTitleAsc(Long ownerId);

    List<ImportantDate> findByContactOwnerIdAndDateGreaterThanEqualOrderByDateAscTitleAsc(
            Long ownerId,
            LocalDate date
    );

    List<ImportantDate> findByContactIdAndTypeOrderByDateAscTitleAsc(Long contactId, ImportantDateType type);

    Optional<ImportantDate> findByIdAndContactId(Long id, Long contactId);
}
