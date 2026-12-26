package com.personalcrm.common;

import com.personalcrm.auth.DuplicateEmailException;
import com.personalcrm.auth.InvalidCurrentPasswordException;
import com.personalcrm.appointment.AppointmentNotFoundException;
import com.personalcrm.contact.AcademicFormationNotFoundException;
import com.personalcrm.contact.ContactNotFoundException;
import com.personalcrm.contact.ContactOccupationNotFoundException;
import com.personalcrm.contact.ImportantDateNotFoundException;
import com.personalcrm.group.GroupNotFoundException;
import com.personalcrm.specialdate.InvalidSpecialDateYearException;
import com.personalcrm.specialdate.SpecialDateAssociationNotFoundException;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler({org.springframework.dao.OptimisticLockingFailureException.class,
            org.springframework.dao.DataIntegrityViolationException.class,
            org.springframework.dao.PessimisticLockingFailureException.class,
            jakarta.persistence.OptimisticLockException.class})
    @ResponseStatus(HttpStatus.CONFLICT)
    public ApiError handleConflict() {
        return ApiError.of("Write conflict. Reload and review the current data.");
    }

    @ExceptionHandler({org.springframework.http.converter.HttpMessageNotReadableException.class,
            org.springframework.web.method.annotation.HandlerMethodValidationException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError handleMalformedRequest() {
        return ApiError.of("Invalid request");
    }

    @ExceptionHandler({org.springframework.dao.DataAccessException.class,
            org.springframework.transaction.TransactionException.class, jakarta.persistence.PersistenceException.class})
    @ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
    public ApiError handlePersistenceFailure(RuntimeException exception) {
        org.slf4j.LoggerFactory.getLogger(ApiExceptionHandler.class)
                .error("Persistence operation failed ({})", exception.getClass().getSimpleName());
        return ApiError.of("Storage unavailable. Check the current state before retrying.");
    }

    @ExceptionHandler(DuplicateEmailException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ApiError handleDuplicateEmail(DuplicateEmailException exception) {
        return ApiError.of(exception.getMessage());
    }

    @ExceptionHandler(AuthenticationException.class)
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public ApiError handleAuthentication(AuthenticationException exception) {
        return ApiError.of("Invalid email or password");
    }

    @ExceptionHandler(InvalidCurrentPasswordException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError handleInvalidCurrentPassword(InvalidCurrentPasswordException exception) {
        return ApiError.of(exception.getMessage());
    }

    @ExceptionHandler(AppointmentNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleAppointmentNotFound(AppointmentNotFoundException exception) {
        return ApiError.of(exception.getMessage());
    }

    @ExceptionHandler(ContactNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleContactNotFound(ContactNotFoundException exception) {
        return ApiError.of(exception.getMessage());
    }

    @ExceptionHandler(AcademicFormationNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleAcademicFormationNotFound(AcademicFormationNotFoundException exception) {
        return ApiError.of(exception.getMessage());
    }

    @ExceptionHandler(ContactOccupationNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleContactOccupationNotFound(ContactOccupationNotFoundException exception) {
        return ApiError.of(exception.getMessage());
    }

    @ExceptionHandler(ImportantDateNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleImportantDateNotFound(ImportantDateNotFoundException exception) {
        return ApiError.of(exception.getMessage());
    }

    @ExceptionHandler(GroupNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleGroupNotFound(GroupNotFoundException exception) {
        return ApiError.of(exception.getMessage());
    }

    @ExceptionHandler(SpecialDateAssociationNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError handleSpecialDateAssociationNotFound(SpecialDateAssociationNotFoundException exception) {
        return ApiError.of(exception.getMessage());
    }

    @ExceptionHandler(InvalidSpecialDateYearException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError handleInvalidSpecialDateYear(InvalidSpecialDateYearException exception) {
        return ApiError.of(exception.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError handleValidation(MethodArgumentNotValidException exception) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (FieldError fieldError : exception.getBindingResult().getFieldErrors()) {
            errors.putIfAbsent(fieldError.getField(), fieldError.getDefaultMessage());
        }
        return ApiError.validation(errors);
    }
}
