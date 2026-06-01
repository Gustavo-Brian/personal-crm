package com.personalcrm.specialdate;

public class InvalidSpecialDateYearException extends RuntimeException {

    public InvalidSpecialDateYearException() {
        super("Special date year must be between 1900 and 2100");
    }
}
