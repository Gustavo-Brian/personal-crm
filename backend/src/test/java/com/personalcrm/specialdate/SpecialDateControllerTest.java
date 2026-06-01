package com.personalcrm.specialdate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.personalcrm.auth.RegisterUserRequest;
import com.personalcrm.auth.UserRegistrationService;
import com.personalcrm.auth.jwt.JwtTokenService;
import com.personalcrm.contact.ContactRepository;
import com.personalcrm.user.User;
import com.personalcrm.user.UserRepository;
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
class SpecialDateControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ContactSpecialDateAssociationRepository associationRepository;

    @Autowired
    private ContactRepository contactRepository;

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
    void listsCalculatedSpecialDatesForRequestedYear() throws Exception {
        String token = createTokenFor("Special Date Owner", "special-date-owner@example.com");

        mockMvc.perform(get("/special-dates")
                        .param("year", "2030")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(9)))
                .andExpect(jsonPath("$[0].code").value("NEW_YEAR"))
                .andExpect(jsonPath("$[0].title").value("New Year's Day"))
                .andExpect(jsonPath("$[0].date").value("2030-01-01"))
                .andExpect(jsonPath("$[1].code").value("CARNIVAL"))
                .andExpect(jsonPath("$[1].date").value("2030-03-05"))
                .andExpect(jsonPath("$[4].code").value("MOTHERS_DAY"))
                .andExpect(jsonPath("$[4].date").value("2030-05-12"))
                .andExpect(jsonPath("$[7].code").value("FATHERS_DAY"))
                .andExpect(jsonPath("$[7].date").value("2030-08-11"))
                .andExpect(jsonPath("$[8].code").value("CHRISTMAS"))
                .andExpect(jsonPath("$[8].date").value("2030-12-25"));
    }

    @Test
    void associatesListsPreventsDuplicateAndRemovesSpecialDateFromContact() throws Exception {
        String token = createTokenFor("Special Date Contact Owner", "special-date-contact@example.com");
        Long contactId = createContact(token, "Important Person");
        Long associationId = associateSpecialDate(token, contactId, "MOTHERS_DAY");
        Long duplicateAssociationId = associateSpecialDate(token, contactId, "MOTHERS_DAY");

        assertThat(duplicateAssociationId).isEqualTo(associationId);
        assertThat(associationRepository.count()).isEqualTo(1);

        mockMvc.perform(get("/contacts/{contactId}/special-dates", contactId)
                        .param("year", "2030")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(associationId))
                .andExpect(jsonPath("$[0].contactId").value(contactId))
                .andExpect(jsonPath("$[0].code").value("MOTHERS_DAY"))
                .andExpect(jsonPath("$[0].title").value("Mother's Day"))
                .andExpect(jsonPath("$[0].date").value("2030-05-12"))
                .andExpect(jsonPath("$[0].category").value("RELATIONSHIP"))
                .andExpect(jsonPath("$[0].createdAt", notNullValue()));

        mockMvc.perform(delete("/contacts/{contactId}/special-dates/{associationId}", contactId, associationId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/contacts/{contactId}/special-dates", contactId)
                        .param("year", "2030")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        assertThat(associationRepository.count()).isZero();
    }

    @Test
    void preventsAssociatingSpecialDateToContactFromAnotherUser() throws Exception {
        String ownerToken = createTokenFor("Owner User", "special-date-private-owner@example.com");
        String otherToken = createTokenFor("Other User", "special-date-private-other@example.com");
        Long ownerContactId = createContact(ownerToken, "Private Contact");

        mockMvc.perform(post("/contacts/{contactId}/special-dates", ownerContactId)
                        .param("year", "2030")
                        .header(HttpHeaders.AUTHORIZATION, bearer(otherToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "code": "CHRISTMAS"
                                }
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Contact not found: " + ownerContactId));

        assertThat(associationRepository.count()).isZero();
    }

    @Test
    void rejectsUnsupportedSpecialDateYear() throws Exception {
        String token = createTokenFor("Special Date Year Owner", "special-date-year@example.com");

        mockMvc.perform(get("/special-dates")
                        .param("year", "1800")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Special date year must be between 1900 and 2100"));
    }

    private Long associateSpecialDate(String token, Long contactId, String code) throws Exception {
        MvcResult result = mockMvc.perform(post("/contacts/{contactId}/special-dates", contactId)
                        .param("year", "2030")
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

    private Long createContact(String token, String name) throws Exception {
        MvcResult result = mockMvc.perform(post("/contacts")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "%s",
                                  "organization": "Special Dates Network",
                                  "jobTitle": "Advisor",
                                  "birthday": null
                                }
                                """.formatted(name)))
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
        associationRepository.deleteAll();
        contactRepository.deleteAll();
        userRepository.deleteAll();
    }
}
