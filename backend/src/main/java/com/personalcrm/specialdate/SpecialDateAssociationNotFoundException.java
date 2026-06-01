package com.personalcrm.specialdate;

public class SpecialDateAssociationNotFoundException extends RuntimeException {

    public SpecialDateAssociationNotFoundException(Long id) {
        super("Special date association not found: " + id);
    }
}
