package com.briefready;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
@SpringBootApplication
public class BriefReadyApplication {
    @Bean ReviewService reviewService() { return new ReviewService(); }
    public static void main(String[] args) { SpringApplication.run(BriefReadyApplication.class,args); }
}
