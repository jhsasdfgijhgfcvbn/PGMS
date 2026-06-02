package com.example.PGMS.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
    	
    	String file = "file:";
    	String dir = "user.dir";
    	
        registry.addResourceHandler("/refunds/**")
        .addResourceLocations(file + System.getProperty(dir) + "/uploads/refunds/");
        
        registry.addResourceHandler("/payments/**")
        .addResourceLocations(file + System.getProperty(dir) + "/uploads/payments/");
        
        registry.addResourceHandler("/profiles/**")
        .addResourceLocations(file + System.getProperty(dir) + "/uploads/profiles/");
    }
}

