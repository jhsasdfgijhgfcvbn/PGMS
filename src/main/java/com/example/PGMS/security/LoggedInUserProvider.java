package com.example.PGMS.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.example.PGMS.exception.InvalidOperationException;

@Component
public class LoggedInUserProvider {

    public Long getUserId() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || authentication.getPrincipal() == null) {
            throw new InvalidOperationException("Unauthorized access");
        }

        return (Long) authentication.getPrincipal();
    }
}
