package com.example.PGMS.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

@Configuration
@EnableAsync
public class AsyncConfig {
    // Enables @Async on EmailService methods
    // Uses Spring's default SimpleAsyncTaskExecutor
    // Email failures will never block your main request thread
}