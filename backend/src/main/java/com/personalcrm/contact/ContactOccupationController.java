package com.personalcrm.contact;

import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/contacts/{contactId}/occupations")
public class ContactOccupationController {

    private final ContactOccupationService contactOccupationService;

    public ContactOccupationController(ContactOccupationService contactOccupationService) {
        this.contactOccupationService = contactOccupationService;
    }

    @GetMapping
    public List<ContactOccupationResponse> listOccupations(
            Principal principal,
            @PathVariable Long contactId
    ) {
        return contactOccupationService.listOccupations(principal.getName(), contactId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ContactOccupationResponse createOccupation(
            Principal principal,
            @PathVariable Long contactId,
            @Valid @RequestBody ContactOccupationRequest request
    ) {
        return contactOccupationService.createOccupation(principal.getName(), contactId, request);
    }

    @GetMapping("/{occupationId}")
    public ContactOccupationResponse getOccupation(
            Principal principal,
            @PathVariable Long contactId,
            @PathVariable Long occupationId
    ) {
        return contactOccupationService.getOccupation(principal.getName(), contactId, occupationId);
    }

    @PutMapping("/{occupationId}")
    public ContactOccupationResponse updateOccupation(
            Principal principal,
            @PathVariable Long contactId,
            @PathVariable Long occupationId,
            @Valid @RequestBody ContactOccupationRequest request
    ) {
        return contactOccupationService.updateOccupation(principal.getName(), contactId, occupationId, request);
    }

    @DeleteMapping("/{occupationId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteOccupation(
            Principal principal,
            @PathVariable Long contactId,
            @PathVariable Long occupationId,
            @RequestParam(required = false) Long version
    ) {
        contactOccupationService.deleteOccupation(principal.getName(), contactId, occupationId, version);
    }
}
