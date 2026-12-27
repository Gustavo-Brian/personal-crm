package com.personalcrm.contact;

import com.personalcrm.specialdate.ContactSpecialDateRequest;
import com.personalcrm.specialdate.SpecialDateService;
import java.util.HashSet;
import java.util.Set;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.stereotype.Component;

@Component
class ContactRelations {
    private final ContactOccupationService occupations;
    private final AcademicFormationService formations;
    private final SpecialDateService specialDates;

    ContactRelations(ContactOccupationService occupations, AcademicFormationService formations,
                     SpecialDateService specialDates) {
        this.occupations = occupations;
        this.formations = formations;
        this.specialDates = specialDates;
    }

    // Omitted lists are untouched. Submitted lists describe the intended membership.
    // All operations join ContactService's transaction and verify the owner.
    void apply(String owner, Long contact, ContactRequest request) {
        if (request.occupations() != null) {
            var previous = occupations.listOccupations(owner, contact);
            Set<Long> retained = new HashSet<>();
            for (var row : request.occupations()) {
                if (row.id() == null) {
                    occupations.createOccupation(owner, contact, row);
                } else {
                    retain(retained, row.id());
                    occupations.updateOccupation(owner, contact, row.id(), row);
                }
            }
            for (var row : previous) {
                if (!retained.contains(row.id())) occupations.deleteOccupation(owner, contact, row.id(), row.version());
            }
        }
        if (request.academicFormations() != null) {
            var previous = formations.listFormations(owner, contact);
            Set<Long> retained = new HashSet<>();
            for (var row : request.academicFormations()) {
                if (row.id() == null) {
                    formations.createFormation(owner, contact, row);
                } else {
                    retain(retained, row.id());
                    formations.updateFormation(owner, contact, row.id(), row);
                }
            }
            for (var row : previous) {
                if (!retained.contains(row.id())) formations.deleteFormation(owner, contact, row.id(), row.version());
            }
        }
        if (request.celebrations() != null) {
            var missing = new HashSet<>(request.celebrations());
            for (var row : specialDates.listContactSpecialDates(owner, contact, null)) {
                if (!missing.remove(row.code())) specialDates.removeContactSpecialDate(owner, contact, row.id());
            }
            for (var code : missing) {
                specialDates.associateContactWithSpecialDate(owner, contact, new ContactSpecialDateRequest(code), null);
            }
        }
    }

    private void retain(Set<Long> retained, Long id) {
        if (!retained.add(id)) throw new OptimisticLockingFailureException("Duplicate child ID");
    }
}
