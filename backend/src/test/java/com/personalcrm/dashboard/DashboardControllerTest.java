package com.personalcrm.dashboard;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.personalcrm.appointment.AppointmentRepository;
import com.personalcrm.auth.RegisterUserRequest;
import com.personalcrm.auth.UserRegistrationService;
import com.personalcrm.auth.jwt.JwtTokenService;
import com.personalcrm.contact.ContactRepository;
import com.personalcrm.contact.ImportantDateRepository;
import com.personalcrm.group.ContactGroupRepository;
import com.personalcrm.specialdate.ContactSpecialDateAssociationRepository;
import com.personalcrm.user.User;
import com.personalcrm.user.UserRepository;
import java.time.LocalDate;
import java.util.Map;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DashboardControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private ContactSpecialDateAssociationRepository specialDateAssociationRepository;

    @Autowired
    private ImportantDateRepository importantDateRepository;

    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private ContactGroupRepository groupRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserRegistrationService userRegistrationService;

    @Autowired
    private JwtTokenService jwtTokenService;

    @BeforeEach
    void setUp() {
        cleanDatabase();
    }

    @AfterEach
    void tearDown() {
        cleanDatabase();
    }

    @Test
    void returnsAuthenticatedDashboardTotalsAndUpcomingEvents() throws Exception {
        String ownerToken = createTokenFor("Dashboard Owner", "dashboard-owner@example.com");
        String otherToken = createTokenFor("Other Owner", "dashboard-other@example.com");

        Long ownerContactId = createContact(ownerToken, "Ada Lovelace");
        createContact(ownerToken, "Grace Hopper");
        Long otherContactId = createContact(otherToken, "Other Contact");

        createGroup(ownerToken, "Mentors");
        createGroup(otherToken, "Other Group");

        createAppointment(ownerToken, "Past check-in", "2020-01-10T09:00:00", ownerContactId);
        createAppointment(ownerToken, "Future check-in", "2030-01-10T09:00:00", ownerContactId);
        createAppointment(otherToken, "Other future check-in", "2030-01-09T09:00:00", otherContactId);

        createImportantDate(ownerToken, ownerContactId, "Roadmap review", "2030-01-11");
        createImportantDate(otherToken, otherContactId, "Other review", "2030-01-08");

        associateSpecialDate(ownerToken, ownerContactId, "CHRISTMAS");
        associateSpecialDate(otherToken, otherContactId, "FATHERS_DAY");

        mockMvc.perform(get("/dashboard/summary")
                        .param("limit", "10")
                        .header(HttpHeaders.AUTHORIZATION, bearer(ownerToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totals.contacts").value(2))
                .andExpect(jsonPath("$.totals.groups").value(1))
                .andExpect(jsonPath("$.totals.appointments").value(2))
                .andExpect(jsonPath("$.totals.importantDates").value(1))
                .andExpect(jsonPath("$.totals.specialDateAssociations").value(1))
                .andExpect(jsonPath("$.upcomingEvents", hasSize(3)))
                .andExpect(jsonPath("$.upcomingEvents[0].type").value("SPECIAL_DATE"))
                .andExpect(jsonPath("$.upcomingEvents[0].title").value("Christmas"))
                .andExpect(jsonPath("$.upcomingEvents[0].contactId").value(ownerContactId))
                .andExpect(jsonPath("$.upcomingEvents[0].contactName").value("Ada Lovelace"))
                .andExpect(jsonPath("$.upcomingEvents[1].type").value("APPOINTMENT"))
                .andExpect(jsonPath("$.upcomingEvents[1].title").value("Future check-in"))
                .andExpect(jsonPath("$.upcomingEvents[1].eventDate").value("2030-01-10"))
                .andExpect(jsonPath("$.upcomingEvents[1].eventDateTime").value("2030-01-10T09:00:00"))
                .andExpect(jsonPath("$.upcomingEvents[1].contactId").value(ownerContactId))
                .andExpect(jsonPath("$.upcomingEvents[2].type").value("IMPORTANT_DATE"))
                .andExpect(jsonPath("$.upcomingEvents[2].importantDateType").value("OTHER"))
                .andExpect(jsonPath("$.upcomingEvents[2].title").value("Roadmap review"))
                .andExpect(jsonPath("$.upcomingEvents[2].eventDate").value("2030-01-11"))
                .andExpect(jsonPath("$.upcomingEvents[2].eventDateTime").doesNotExist());
    }

    @Test
    void appliesDashboardUpcomingEventsLimit() throws Exception {
        String token = createTokenFor("Dashboard Limit Owner", "dashboard-limit@example.com");
        Long contactId = createContact(token, "Limit Contact");
        createAppointment(token, "First future event", "2030-02-01T09:00:00", contactId);
        createAppointment(token, "Second future event", "2030-02-02T09:00:00", contactId);

        mockMvc.perform(get("/dashboard/summary")
                        .param("limit", "1")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.upcomingEvents", hasSize(1)))
                .andExpect(jsonPath("$.upcomingEvents[0].title").value("First future event"));
    }

    @Test
    void returnsBirthdaysByNextAnnualOccurrence() throws Exception {
        String token = createTokenFor("Birthday Owner", "dashboard-birthday@example.com");
        LocalDate nextBirthday = LocalDate.now().plusDays(5);
        String birthDate = LocalDate.of(2000, nextBirthday.getMonth(), nextBirthday.getDayOfMonth()).toString();

        Long contactId = createContact(token, "Birthday Contact", birthDate);

        mockMvc.perform(get("/dashboard/summary")
                        .param("limit", "10")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.upcomingEvents", hasSize(1)))
                .andExpect(jsonPath("$.upcomingEvents[0].type").value("IMPORTANT_DATE"))
                .andExpect(jsonPath("$.upcomingEvents[0].importantDateType").value("BIRTHDAY"))
                .andExpect(jsonPath("$.upcomingEvents[0].eventDate").value(nextBirthday.toString()))
                .andExpect(jsonPath("$.upcomingEvents[0].contactId").value(contactId));
    }

    @Test
    void listsPersonalDatesAcrossTheYearWithoutMixingOwnersOrAppointments() throws Exception {
        String token = createTokenFor("Dates Demo", "dates@example.invalid");
        String other = createTokenFor("Other Demo", "other@example.invalid");
        LocalDate today = LocalDate.now();
        Long contact = createContact(token, "Contact Demo", today.withYear(2000).toString());
        createImportantDate(token, contact, "Tomorrow", today.plusDays(1).toString());
        createImportantDate(token, contact, "Past", today.minusDays(1).toString());
        createAppointment(token, "Meeting", today.plusDays(1) + "T10:00:00", contact);
        createImportantDate(other, createContact(other, "Other"), "Private", today.toString());

        mockMvc.perform(get("/dashboard/important-dates")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].importantDateType").value("BIRTHDAY"))
                .andExpect(jsonPath("$[0].eventDate").value(today.toString()))
                .andExpect(jsonPath("$[1].title").value("Tomorrow"))
                .andExpect(jsonPath("$[1].contactId").value(contact));
    }

    private Long createContact(String token, String name) throws Exception {
        return createContact(token, name, null);
    }

    private Long createContact(String token, String name, String birthday) throws Exception {
        MvcResult result = mockMvc.perform(post("/contacts")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "%s",
                                  "organization": "Dashboard Network",
                                  "jobTitle": "Advisor",
                                  "birthday": %s
                                }
                                """.formatted(name, birthday == null ? "null" : "\"%s\"".formatted(birthday))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andReturn();

        return extractId(result);
    }

    private Long createGroup(String token, String name) throws Exception {
        MvcResult result = mockMvc.perform(post("/groups")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "%s",
                                  "description": "Dashboard group",
                                  "colorHex": "#2563eb"
                                }
                                """.formatted(name)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andReturn();

        return extractId(result);
    }

    private Long createAppointment(String token, String title, String startsAt, Long contactId) throws Exception {
        MvcResult result = mockMvc.perform(post("/appointments")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "%s",
                                  "startsAt": "%s",
                                  "endsAt": null,
                                  "location": null,
                                  "description": null,
                                  "contactId": %d
                                }
                                """.formatted(title, startsAt, contactId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andReturn();

        return extractId(result);
    }

    private Long createImportantDate(String token, Long contactId, String title, String date) throws Exception {
        MvcResult result = mockMvc.perform(post("/contacts/{contactId}/important-dates", contactId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "%s",
                                  "date": "%s",
                                  "type": "OTHER",
                                  "description": null
                                }
                                """.formatted(title, date)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andReturn();

        return extractId(result);
    }

    private Long associateSpecialDate(String token, Long contactId, String code) throws Exception {
        MvcResult result = mockMvc.perform(post("/contacts/{contactId}/special-dates", contactId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "code": "%s"
                                }
                                """.formatted(code)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andReturn();

        return extractId(result);
    }

    private Long extractId(MvcResult result) throws Exception {
        Map<String, Object> response = objectMapper.readValue(
                result.getResponse().getContentAsString(),
                new TypeReference<>() {
                }
        );
        return ((Number) response.get("id")).longValue();
    }

    private String createTokenFor(String name, String email) {
        userRegistrationService.register(new RegisterUserRequest(name, email, "password123"));
        User user = userRepository.findByEmail(email).orElseThrow();
        return jwtTokenService.generateToken(user);
    }

    private String bearer(String token) {
        return "Bearer " + token;
    }

    private void cleanDatabase() {
        appointmentRepository.deleteAll();
        specialDateAssociationRepository.deleteAll();
        importantDateRepository.deleteAll();
        contactRepository.deleteAll();
        groupRepository.deleteAll();
        userRepository.deleteAll();
    }
}
