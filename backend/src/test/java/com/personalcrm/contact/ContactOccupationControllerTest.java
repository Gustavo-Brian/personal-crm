package com.personalcrm.contact;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.personalcrm.auth.RegisterUserRequest;
import com.personalcrm.auth.UserRegistrationService;
import com.personalcrm.auth.jwt.JwtTokenService;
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
class ContactOccupationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private ContactOccupationRepository contactOccupationRepository;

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
    void createsListsUpdatesAndDeletesOwnedOccupation() throws Exception {
        String token = createTokenFor("Owner User", "occupation-owner@example.com");
        Long contactId = createContact(token);

        MvcResult created = mockMvc.perform(post("/contacts/{contactId}/occupations", contactId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "  Principal Engineer  ",
                                  "organization": "  Acme Inc  ",
                                  "area": "  Software  ",
                                  "startDate": "2020-01-01",
                                  "endDate": null,
                                  "currentRole": true,
                                  "description": "  Leads product engineering.  "
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andExpect(jsonPath("$.contactId").value(contactId))
                .andExpect(jsonPath("$.title").value("Principal Engineer"))
                .andExpect(jsonPath("$.organization").value("Acme Inc"))
                .andExpect(jsonPath("$.area").value("Software"))
                .andExpect(jsonPath("$.startDate").value("2020-01-01"))
                .andExpect(jsonPath("$.endDate").doesNotExist())
                .andExpect(jsonPath("$.currentRole").value(true))
                .andExpect(jsonPath("$.description").value("Leads product engineering."))
                .andExpect(jsonPath("$.createdAt", notNullValue()))
                .andExpect(jsonPath("$.updatedAt", notNullValue()))
                .andReturn();

        Long occupationId = readId(created);

        mockMvc.perform(get("/contacts/{contactId}/occupations", contactId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(occupationId))
                .andExpect(jsonPath("$[0].title").value("Principal Engineer"));

        mockMvc.perform(get("/contacts/{contactId}/occupations/{occupationId}", contactId, occupationId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(occupationId))
                .andExpect(jsonPath("$.title").value("Principal Engineer"));

        mockMvc.perform(put("/contacts/{contactId}/occupations/{occupationId}", contactId, occupationId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "version": 0,
                                  "title": "Engineering Manager",
                                  "organization": "",
                                  "area": "Leadership",
                                  "startDate": "2022-02-01",
                                  "endDate": "2024-03-01",
                                  "currentRole": false,
                                  "description": ""
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(occupationId))
                .andExpect(jsonPath("$.title").value("Engineering Manager"))
                .andExpect(jsonPath("$.organization").doesNotExist())
                .andExpect(jsonPath("$.area").value("Leadership"))
                .andExpect(jsonPath("$.startDate").value("2022-02-01"))
                .andExpect(jsonPath("$.endDate").value("2024-03-01"))
                .andExpect(jsonPath("$.currentRole").value(false))
                .andExpect(jsonPath("$.description").doesNotExist());

        mockMvc.perform(delete("/contacts/{contactId}/occupations/{occupationId}", contactId, occupationId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token)))
                .andExpect(status().isNoContent());

        assertThat(contactOccupationRepository.existsById(occupationId)).isFalse();
    }

    @Test
    void rejectsInvalidOccupationPayloads() throws Exception {
        String token = createTokenFor("Validation Owner", "occupation-validation@example.com");
        Long contactId = createContact(token);

        mockMvc.perform(post("/contacts/{contactId}/occupations", contactId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "   ",
                                  "organization": "Acme Inc",
                                  "area": "Software",
                                  "currentRole": true
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.errors.title").value("Title is required"));
    }

    @Test
    void isolatesOccupationsByAuthenticatedUser() throws Exception {
        String ownerToken = createTokenFor("Owner User", "occupation-private@example.com");
        String otherToken = createTokenFor("Other User", "occupation-other@example.com");
        Long contactId = createContact(ownerToken);
        Long occupationId = createOccupation(ownerToken, contactId);

        mockMvc.perform(get("/contacts/{contactId}/occupations", contactId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(otherToken)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Contact not found: " + contactId));

        mockMvc.perform(get("/contacts/{contactId}/occupations/{occupationId}", contactId, occupationId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(otherToken)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Contact not found: " + contactId));

        mockMvc.perform(delete("/contacts/{contactId}/occupations/{occupationId}", contactId, occupationId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(otherToken)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Contact not found: " + contactId));

        assertThat(contactOccupationRepository.existsById(occupationId)).isTrue();
    }

    private Long createContact(String token) throws Exception {
        MvcResult result = mockMvc.perform(post("/contacts")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Occupation Contact",
                                  "organization": "Acme Inc",
                                  "jobTitle": "Engineer",
                                  "birthday": null
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andReturn();

        return readId(result);
    }

    private Long createOccupation(String token, Long contactId) throws Exception {
        MvcResult result = mockMvc.perform(post("/contacts/{contactId}/occupations", contactId)
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Developer",
                                  "organization": "Acme Inc",
                                  "area": "Software",
                                  "startDate": "2020-01-01",
                                  "endDate": null,
                                  "currentRole": true,
                                  "description": "Builds internal tools."
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andReturn();

        return readId(result);
    }

    private Long readId(MvcResult result) throws Exception {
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
        contactOccupationRepository.deleteAll();
        contactRepository.deleteAll();
        userRepository.deleteAll();
    }
}
