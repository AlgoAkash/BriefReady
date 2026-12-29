package com.briefready;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import java.util.Map;
@RestController
@RequestMapping("/api")
public class ReviewController {
    private final ReviewService service;
    ReviewController(ReviewService service){this.service=service;}
    record ReviewRequest(@NotBlank @Size(max=12000) String request){}
    @PostMapping("/review")
    public ReviewService.Review review(@Valid @RequestBody ReviewRequest request) {
        return service.review(request.request());
    }
    @GetMapping("/health")
    public Map<String,String> health(){return Map.of("status","ok");}
    @ExceptionHandler({MethodArgumentNotValidException.class, IllegalArgumentException.class, HttpMessageNotReadableException.class})
    public ResponseEntity<Map<String,String>> invalid(Exception ex){
        return ResponseEntity.badRequest().body(Map.of("error","Enter a non-empty request of at most 12,000 characters."));
    }
}
