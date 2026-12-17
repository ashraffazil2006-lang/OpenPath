package com.openpath;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point of the OpenPath backend.
 * Running this class starts Spring Boot, connects to MySQL,
 * scans the com.openpath packages and starts the embedded web server.
 */
@SpringBootApplication
public class OpenPathApplication {

    public static void main(String[] args) {
        SpringApplication.run(OpenPathApplication.class, args);
    }
}
