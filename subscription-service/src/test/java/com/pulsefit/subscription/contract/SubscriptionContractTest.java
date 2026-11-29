package com.pulsefit.subscription.contract;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.pulsefit.subscription.controller.SubscriptionController;
import com.pulsefit.subscription.dto.SubscriptionResponse;
import com.pulsefit.subscription.exception.GlobalExceptionHandler;
import com.pulsefit.subscription.service.SubscriptionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.hamcrest.Matchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Consumer-Driven Contract Test: Provider Side (Subscription Service).
 * Verifies that Subscription Service strictly fulfills the REST API Contract
 * expected by downstream consumers (Attendance Service SubscriptionClient OpenFeign mesh).
 */
@DisplayName("Contract Tests: Subscription Service Provider Contract")
class SubscriptionContractTest {

    private MockMvc mockMvc;
    private SubscriptionService subscriptionService;

    @BeforeEach
    void setUp() {
        subscriptionService = Mockito.mock(SubscriptionService.class);
        SubscriptionController controller = new SubscriptionController(subscriptionService);

        ObjectMapper objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setMessageConverters(new MappingJackson2HttpMessageConverter(objectMapper))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("Contract: GET /api/subscriptions/member/{id}/active must fulfill Turnstile SubscriptionDto contract")
    void verifyActiveSubscriptionContractForTurnstileConsumer() throws Exception {
        SubscriptionResponse contractPayload = new SubscriptionResponse();
        contractPayload.setSubscriptionId(100L);
        contractPayload.setMemberId(1L);
        contractPayload.setPlanId(1L);
        contractPayload.setPlanName("ALL_ACCESS_ANNUAL");
        contractPayload.setPlanType("ALL_ACCESS_ANNUAL");
        contractPayload.setStartDate(LocalDate.of(2026, 1, 1));
        contractPayload.setExpiryDate(LocalDate.of(2027, 1, 1));
        contractPayload.setStatus("ACTIVE");
        contractPayload.setFacilityTier("MULTI_FACILITY");
        contractPayload.setPrice(1200.0);
        contractPayload.setCurrentlyValid(true);
        contractPayload.setCreatedAt(LocalDateTime.now());

        when(subscriptionService.getActiveSubscriptionForMember(1L)).thenReturn(Optional.of(contractPayload));

        mockMvc.perform(get("/api/subscriptions/member/1/active")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                // Contract Schema Constraints
                .andExpect(jsonPath("$.subscriptionId", is(100)))
                .andExpect(jsonPath("$.memberId", is(1)))
                .andExpect(jsonPath("$.planType", is("ALL_ACCESS_ANNUAL")))
                .andExpect(jsonPath("$.status", is("ACTIVE")))
                .andExpect(jsonPath("$.expiryDate", is("2027-01-01")))
                .andExpect(jsonPath("$.currentlyValid", is(true)))
                .andExpect(jsonPath("$.facilityTier", is("MULTI_FACILITY")));
    }

    @Test
    @DisplayName("Contract: GET /api/subscriptions/member/{id}/active returns 404 when expired or absent")
    void verifyActiveSubscriptionContractNotFoundBehavior() throws Exception {
        when(subscriptionService.getActiveSubscriptionForMember(99L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/subscriptions/member/99/active")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.memberId", is(99)))
                .andExpect(jsonPath("$.hasActiveSubscription", is(false)))
                .andExpect(jsonPath("$.message", containsString("No active subscription found")));
    }
}
