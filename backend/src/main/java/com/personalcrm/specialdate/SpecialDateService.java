package com.personalcrm.specialdate;

import com.personalcrm.contact.Contact;
import com.personalcrm.contact.ContactNotFoundException;
import com.personalcrm.contact.ContactRepository;
import com.personalcrm.user.User;
import com.personalcrm.user.UserRepository;
import java.time.Clock;
import java.time.Year;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SpecialDateService {

    private final SpecialDateCalculator specialDateCalculator;
    private final ContactSpecialDateAssociationRepository associationRepository;
    private final ContactRepository contactRepository;
    private final UserRepository userRepository;
    private final Clock clock;

    public SpecialDateService(
            SpecialDateCalculator specialDateCalculator,
            ContactSpecialDateAssociationRepository associationRepository,
            ContactRepository contactRepository,
            UserRepository userRepository
    ) {
        this.specialDateCalculator = specialDateCalculator;
        this.associationRepository = associationRepository;
        this.contactRepository = contactRepository;
        this.userRepository = userRepository;
        this.clock = Clock.systemDefaultZone();
    }

    @Transactional(readOnly = true)
    public List<SpecialDateResponse> listSpecialDates(Integer year) {
        return specialDateCalculator.listForYear(resolveYear(year));
    }

    @Transactional(readOnly = true)
    public List<ContactSpecialDateResponse> listContactSpecialDates(
            String authenticatedEmail,
            Long contactId,
            Integer year
    ) {
        User owner = findAuthenticatedUser(authenticatedEmail);
        Contact contact = findOwnedContact(contactId, owner.getId());
        int resolvedYear = resolveYear(year);

        return associationRepository.findByContactId(contact.getId())
                .stream()
                .map(association -> toResponse(association, resolvedYear))
                .sorted(Comparator
                        .comparing(ContactSpecialDateResponse::date)
                        .thenComparing(ContactSpecialDateResponse::title))
                .toList();
    }

    @Transactional
    public ContactSpecialDateResponse associateContactWithSpecialDate(
            String authenticatedEmail,
            Long contactId,
            ContactSpecialDateRequest request,
            Integer year
    ) {
        User owner = findAuthenticatedUser(authenticatedEmail);
        Contact contact = findOwnedContact(contactId, owner.getId());
        int resolvedYear = resolveYear(year);
        ContactSpecialDateAssociation association = associationRepository
                .findByContactIdAndCode(contact.getId(), request.code())
                .orElseGet(() -> associationRepository.save(
                        new ContactSpecialDateAssociation(contact, request.code())
                ));

        return toResponse(association, resolvedYear);
    }

    @Transactional
    public void removeContactSpecialDate(
            String authenticatedEmail,
            Long contactId,
            Long associationId
    ) {
        User owner = findAuthenticatedUser(authenticatedEmail);
        Contact contact = findOwnedContact(contactId, owner.getId());
        ContactSpecialDateAssociation association = associationRepository
                .findByIdAndContactId(associationId, contact.getId())
                .orElseThrow(() -> new SpecialDateAssociationNotFoundException(associationId));

        associationRepository.delete(association);
    }

    private ContactSpecialDateResponse toResponse(ContactSpecialDateAssociation association, int year) {
        SpecialDateResponse specialDate = specialDateCalculator.calculate(association.getCode(), year);
        return ContactSpecialDateResponse.from(association, specialDate);
    }

    private int resolveYear(Integer year) {
        int resolvedYear = year == null ? Year.now(clock).getValue() : year;
        if (resolvedYear < 1900 || resolvedYear > 2100) {
            throw new InvalidSpecialDateYearException();
        }
        return resolvedYear;
    }

    private User findAuthenticatedUser(String authenticatedEmail) {
        return userRepository.findByEmail(normalizeEmail(authenticatedEmail))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }

    private Contact findOwnedContact(Long contactId, Long ownerId) {
        return contactRepository.findByIdAndOwnerId(contactId, ownerId)
                .orElseThrow(() -> new ContactNotFoundException(contactId));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
