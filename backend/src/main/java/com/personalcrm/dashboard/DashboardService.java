package com.personalcrm.dashboard;

import com.personalcrm.appointment.Appointment;
import com.personalcrm.appointment.AppointmentRepository;
import com.personalcrm.contact.Contact;
import com.personalcrm.contact.ContactRepository;
import com.personalcrm.contact.ImportantDate;
import com.personalcrm.contact.ImportantDateRepository;
import com.personalcrm.contact.ImportantDateType;
import com.personalcrm.group.ContactGroupRepository;
import com.personalcrm.specialdate.ContactSpecialDateAssociation;
import com.personalcrm.specialdate.ContactSpecialDateAssociationRepository;
import com.personalcrm.specialdate.SpecialDateCalculator;
import com.personalcrm.specialdate.SpecialDateResponse;
import com.personalcrm.user.User;
import com.personalcrm.user.UserRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.stream.Stream;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private static final int DEFAULT_LIMIT = 10;
    private static final int MAX_LIMIT = 20;

    private final ContactRepository contactRepository;
    private final ContactGroupRepository groupRepository;
    private final AppointmentRepository appointmentRepository;
    private final ImportantDateRepository importantDateRepository;
    private final ContactSpecialDateAssociationRepository specialDateAssociationRepository;
    private final SpecialDateCalculator specialDateCalculator;
    private final UserRepository userRepository;
    private final Clock clock;

    public DashboardService(
            ContactRepository contactRepository,
            ContactGroupRepository groupRepository,
            AppointmentRepository appointmentRepository,
            ImportantDateRepository importantDateRepository,
            ContactSpecialDateAssociationRepository specialDateAssociationRepository,
            SpecialDateCalculator specialDateCalculator,
            UserRepository userRepository
    ) {
        this.contactRepository = contactRepository;
        this.groupRepository = groupRepository;
        this.appointmentRepository = appointmentRepository;
        this.importantDateRepository = importantDateRepository;
        this.specialDateAssociationRepository = specialDateAssociationRepository;
        this.specialDateCalculator = specialDateCalculator;
        this.userRepository = userRepository;
        this.clock = Clock.systemDefaultZone();
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(String authenticatedEmail, Integer limit) {
        User owner = findAuthenticatedUser(authenticatedEmail);
        int resolvedLimit = resolveLimit(limit);
        LocalDate today = LocalDate.now(clock);
        LocalDateTime now = LocalDateTime.now(clock);

        DashboardTotalsResponse totals = new DashboardTotalsResponse(
                contactRepository.countByOwnerId(owner.getId()),
                groupRepository.countByOwnerId(owner.getId()),
                appointmentRepository.countByOwnerId(owner.getId()),
                importantDateRepository.countByContactOwnerId(owner.getId()),
                specialDateAssociationRepository.countByContactOwnerId(owner.getId())
        );

        List<DashboardUpcomingEventResponse> upcomingEvents = Stream.concat(
                        Stream.concat(
                                upcomingAppointments(owner.getId(), now),
                                upcomingImportantDates(owner.getId(), today)
                        ),
                        upcomingSpecialDates(owner.getId(), today)
                )
                .sorted(Comparator
                        .comparing(DashboardService::eventSortDateTime)
                        .thenComparing(DashboardUpcomingEventResponse::title))
                .limit(resolvedLimit)
                .toList();

        return new DashboardSummaryResponse(totals, upcomingEvents);
    }

    @Transactional(readOnly = true)
    public List<DashboardUpcomingEventResponse> getImportantDates(String authenticatedEmail) {
        User owner = findAuthenticatedUser(authenticatedEmail);
        // The agenda needs all personal dates, independent of the mixed summary limit.
        return upcomingImportantDates(owner.getId(), LocalDate.now(clock))
                .sorted(Comparator.comparing(DashboardUpcomingEventResponse::eventDate)
                        .thenComparing(DashboardUpcomingEventResponse::title))
                .toList();
    }

    private Stream<DashboardUpcomingEventResponse> upcomingAppointments(Long ownerId, LocalDateTime now) {
        return appointmentRepository
                .findByOwnerIdAndStartsAtGreaterThanEqualOrderByStartsAtAscTitleAsc(ownerId, now)
                .stream()
                .map(this::toAppointmentEvent);
    }

    private Stream<DashboardUpcomingEventResponse> upcomingImportantDates(Long ownerId, LocalDate today) {
        return importantDateRepository
                .findByContactOwnerIdOrderByDateAscTitleAsc(ownerId)
                .stream()
                .map(importantDate -> toImportantDateEvent(importantDate, today))
                .filter(event -> !event.eventDate().isBefore(today));
    }

    private Stream<DashboardUpcomingEventResponse> upcomingSpecialDates(Long ownerId, LocalDate today) {
        return specialDateAssociationRepository.findByContactOwnerId(ownerId)
                .stream()
                .map(association -> toSpecialDateEvent(association, today));
    }

    private DashboardUpcomingEventResponse toAppointmentEvent(Appointment appointment) {
        Contact contact = appointment.getContact();
        return new DashboardUpcomingEventResponse(
                DashboardEventType.APPOINTMENT,
                appointment.getId(),
                appointment.getTitle(),
                appointment.getStartsAt().toLocalDate(),
                appointment.getStartsAt(),
                null,
                contact == null ? null : contact.getId(),
                contact == null ? null : contact.getName()
        );
    }

    private DashboardUpcomingEventResponse toImportantDateEvent(ImportantDate importantDate, LocalDate today) {
        Contact contact = importantDate.getContact();
        LocalDate eventDate = eventDateForDashboard(importantDate, today);
        return new DashboardUpcomingEventResponse(
                DashboardEventType.IMPORTANT_DATE,
                importantDate.getId(),
                importantDate.getTitle(),
                eventDate,
                null,
                importantDate.getType().name(),
                contact.getId(),
                contact.getName()
        );
    }

    private DashboardUpcomingEventResponse toSpecialDateEvent(
            ContactSpecialDateAssociation association,
            LocalDate today
    ) {
        int year = Year.from(today).getValue();
        SpecialDateResponse specialDate = specialDateCalculator.calculate(association.getCode(), year);
        if (specialDate.date().isBefore(today)) {
            specialDate = specialDateCalculator.calculate(association.getCode(), year + 1);
        }

        Contact contact = association.getContact();
        return new DashboardUpcomingEventResponse(
                DashboardEventType.SPECIAL_DATE,
                association.getId(),
                specialDate.title(),
                specialDate.date(),
                null,
                null,
                contact.getId(),
                contact.getName()
        );
    }

    private static LocalDateTime eventSortDateTime(DashboardUpcomingEventResponse event) {
        if (event.eventDateTime() != null) {
            return event.eventDateTime();
        }
        return event.eventDate().atStartOfDay();
    }

    private LocalDate eventDateForDashboard(ImportantDate importantDate, LocalDate today) {
        if (!isRecurringImportantDate(importantDate.getType())) {
            return importantDate.getDate();
        }

        LocalDate next = sameMonthDayInYear(importantDate.getDate(), today.getYear());
        if (next.isBefore(today)) {
            next = sameMonthDayInYear(importantDate.getDate(), today.getYear() + 1);
        }
        return next;
    }

    private boolean isRecurringImportantDate(ImportantDateType type) {
        return type == ImportantDateType.BIRTHDAY || type == ImportantDateType.ANNIVERSARY;
    }

    private LocalDate sameMonthDayInYear(LocalDate date, int year) {
        int day = Math.min(date.getDayOfMonth(), date.getMonth().length(Year.isLeap(year)));
        return LocalDate.of(year, date.getMonth(), day);
    }

    private int resolveLimit(Integer limit) {
        if (limit == null) {
            return DEFAULT_LIMIT;
        }
        return Math.max(1, Math.min(limit, MAX_LIMIT));
    }

    private User findAuthenticatedUser(String authenticatedEmail) {
        return userRepository.findByEmail(normalizeEmail(authenticatedEmail))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
