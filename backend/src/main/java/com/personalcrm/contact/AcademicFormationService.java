package com.personalcrm.contact;

import com.personalcrm.common.Revisions;
import com.personalcrm.user.User;
import com.personalcrm.user.UserRepository;
import java.util.List;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AcademicFormationService {

    private final AcademicFormationRepository academicFormationRepository;
    private final ContactRepository contactRepository;
    private final UserRepository userRepository;

    public AcademicFormationService(
            AcademicFormationRepository academicFormationRepository,
            ContactRepository contactRepository,
            UserRepository userRepository
    ) {
        this.academicFormationRepository = academicFormationRepository;
        this.contactRepository = contactRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<AcademicFormationResponse> listFormations(String authenticatedId, Long contactId) {
        Contact contact = findOwnedContact(authenticatedId, contactId);

        return academicFormationRepository.findByContactIdOrderByStartDateDescInstitutionAsc(contact.getId())
                .stream()
                .map(AcademicFormationResponse::from)
                .toList();
    }

    @Transactional
    public AcademicFormationResponse createFormation(
            String authenticatedId,
            Long contactId,
            AcademicFormationRequest request
    ) {
        Contact contact = findOwnedContact(authenticatedId, contactId);
        contact.touch();
        AcademicFormation formation = new AcademicFormation(
                contact,
                normalizeRequired(request.institution()),
                normalizeOptional(request.degree()),
                normalizeOptional(request.fieldOfStudy()),
                request.startDate(),
                request.endDate(),
                normalizeOptional(request.description())
        );

        formation.updateStatus(request.status());
        return AcademicFormationResponse.from(academicFormationRepository.save(formation));
    }

    @Transactional(readOnly = true)
    public AcademicFormationResponse getFormation(String authenticatedId, Long contactId, Long formationId) {
        findOwnedContact(authenticatedId, contactId);
        AcademicFormation formation = findFormation(contactId, formationId);

        return AcademicFormationResponse.from(formation);
    }

    @Transactional
    public AcademicFormationResponse updateFormation(
            String authenticatedId,
            Long contactId,
            Long formationId,
            AcademicFormationRequest request
    ) {
        Contact contact = findOwnedContact(authenticatedId, contactId);
        contact.touch();
        AcademicFormation formation = findFormation(contactId, formationId);
        Revisions.require(request.version(), formation.getVersion());
        formation.updateDetails(
                normalizeRequired(request.institution()),
                normalizeOptional(request.degree()),
                normalizeOptional(request.fieldOfStudy()),
                request.startDate(),
                request.endDate(),
                normalizeOptional(request.description())
        );

        formation.updateStatus(request.status());
        academicFormationRepository.flush();
        return AcademicFormationResponse.from(formation);
    }

    @Transactional
    public void deleteFormation(String authenticatedId, Long contactId, Long formationId, Long version) {
        Contact contact = findOwnedContact(authenticatedId, contactId);
        contact.touch();
        AcademicFormation formation = findFormation(contactId, formationId);
        if (version != null) Revisions.require(version, formation.getVersion());

        academicFormationRepository.delete(formation);
    }

    private Contact findOwnedContact(String authenticatedId, Long contactId) {
        User owner = userRepository.findById(Long.valueOf(authenticatedId))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        return contactRepository.findByIdAndOwnerId(contactId, owner.getId())
                .orElseThrow(() -> new ContactNotFoundException(contactId));
    }

    private AcademicFormation findFormation(Long contactId, Long formationId) {
        return academicFormationRepository.findByIdAndContactId(formationId, contactId)
                .orElseThrow(() -> new AcademicFormationNotFoundException(formationId));
    }


    private String normalizeRequired(String value) {
        return value.trim();
    }

    private String normalizeOptional(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
