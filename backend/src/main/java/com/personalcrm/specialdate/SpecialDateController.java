package com.personalcrm.specialdate;

import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SpecialDateController {

    private final SpecialDateService specialDateService;

    public SpecialDateController(SpecialDateService specialDateService) {
        this.specialDateService = specialDateService;
    }

    @GetMapping("/special-dates")
    public List<SpecialDateResponse> listSpecialDates(@RequestParam(required = false) Integer year) {
        return specialDateService.listSpecialDates(year);
    }

    @GetMapping("/contacts/{contactId}/special-dates")
    public List<ContactSpecialDateResponse> listContactSpecialDates(
            Principal principal,
            @PathVariable Long contactId,
            @RequestParam(required = false) Integer year
    ) {
        return specialDateService.listContactSpecialDates(principal.getName(), contactId, year);
    }

    @PostMapping("/contacts/{contactId}/special-dates")
    @ResponseStatus(HttpStatus.CREATED)
    public ContactSpecialDateResponse associateContactWithSpecialDate(
            Principal principal,
            @PathVariable Long contactId,
            @Valid @RequestBody ContactSpecialDateRequest request,
            @RequestParam(required = false) Integer year
    ) {
        return specialDateService.associateContactWithSpecialDate(
                principal.getName(),
                contactId,
                request,
                year
        );
    }

    @DeleteMapping("/contacts/{contactId}/special-dates/{associationId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeContactSpecialDate(
            Principal principal,
            @PathVariable Long contactId,
            @PathVariable Long associationId
    ) {
        specialDateService.removeContactSpecialDate(principal.getName(), contactId, associationId);
    }
}
