package com.personalcrm.contact;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/contact-imports")
public class ContactImportController {
    private final ContactImportService imports;

    public ContactImportController(ContactImportService imports) {
        this.imports = imports;
    }

    @GetMapping("/{file}")
    public List<Integer> confirmed(Principal principal, @PathVariable @Pattern(regexp = "[a-f0-9]{64}") String file) {
        return imports.confirmed(Long.valueOf(principal.getName()), file);
    }

    @PutMapping("/{file}/{row}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void save(Principal principal, @PathVariable @Pattern(regexp = "[a-f0-9]{64}") String file,
                     @PathVariable @Min(1) @Max(500) int row, @Valid @RequestBody ContactRequest request) {
        imports.save(Long.valueOf(principal.getName()), file, row, request);
    }
}
