package com.rimventes.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.BAD_REQUEST) // 400
public class ApiException extends RuntimeException {
    public ApiException(String message) {
        super(message);
    }
}
