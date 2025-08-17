package org.example.cimscinema;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CimsCinema5Application {

    public static void main(String[] args) {
        SpringApplication.run(CimsCinema5Application.class, args);
    }

}
