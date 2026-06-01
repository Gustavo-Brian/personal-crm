package com.personalcrm.specialdate;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactSpecialDateAssociationRepository extends JpaRepository<ContactSpecialDateAssociation, Long> {

    List<ContactSpecialDateAssociation> findByContactId(Long contactId);

    List<ContactSpecialDateAssociation> findByContactOwnerId(Long ownerId);

    long countByContactOwnerId(Long ownerId);

    Optional<ContactSpecialDateAssociation> findByIdAndContactId(Long id, Long contactId);

    Optional<ContactSpecialDateAssociation> findByContactIdAndCode(Long contactId, SpecialDateCode code);
}
