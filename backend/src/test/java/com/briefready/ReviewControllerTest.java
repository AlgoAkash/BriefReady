package com.briefready;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootTest
@AutoConfigureMockMvc
class ReviewControllerTest {
 @Autowired MockMvc mvc;
 @Test void endpointReturnsEvidence() throws Exception {
  mvc.perform(post("/api/review").contentType("application/json").content("{\"request\":\"Build a website. Budget ₹5000.\"}"))
    .andExpect(status().isOk()).andExpect(jsonPath("$.original").value("Build a website. Budget ₹5000."))
    .andExpect(jsonPath("$.requirements[0].sourceStart").value(0))
    .andExpect(jsonPath("$.requirements[0].quote").value("Build a website."))
    .andExpect(jsonPath("$.checklist").isArray()).andExpect(jsonPath("$.questions").isArray());
 }
 @Test void emptyGets400() throws Exception {mvc.perform(post("/api/review").contentType("application/json").content("{\"request\":\" \"}")).andExpect(status().isBadRequest());}
 @Test void health() throws Exception {mvc.perform(get("/api/health")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ok"));}
}
