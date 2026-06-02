package com.example.PGMS;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;
//import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;



@SpringBootApplication
@EnableScheduling
public class PgmsApplication {

	public static void main(String[] args) {
		SpringApplication.run(PgmsApplication.class, args);
//		BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
//      System.out.println(encoder.encode("Owner123"));
	}

}

