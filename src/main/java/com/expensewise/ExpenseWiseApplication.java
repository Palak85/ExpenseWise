package com.expensewise;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main entry point for the ExpenseWise Application.
 * The @SpringBootApplication annotation enables:
 * 1. @SpringBootConfiguration: Custom configuration capabilities.
 * 2. @EnableAutoConfiguration: Tells Spring Boot to start adding beans based on classpath settings.
 * 3. @ComponentScan: Scans for other components, configurations, and services in this package and sub-packages.
 */
@SpringBootApplication
public class ExpenseWiseApplication {

    public static void main(String[] args) {
        SpringApplication.run(ExpenseWiseApplication.class, args);
    }
}
