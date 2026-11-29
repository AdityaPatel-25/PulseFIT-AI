package com.pulsefit.member.contract;

import com.pulsefit.member.controller.MemberController;
import com.pulsefit.member.dto.MemberResponse;
import com.pulsefit.member.exception.GlobalExceptionHandler;
import com.pulsefit.member.service.MemberService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDateTime;

import static org.hamcrest.Matchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Consumer-Driven Contract Test: Provider Side (Member Service).
 * Verifies that Member Service strictly fulfills the REST API Contract
 * expected by downstream consumers (Attendance Service MemberClient OpenFeign mesh).
 */
@DisplayName("Contract Tests: Member Service Provider Contract")
class MemberContractTest {

    private MockMvc mockMvc;
    private MemberService memberService;

    @BeforeEach
    void setUp() {
        memberService = Mockito.mock(MemberService.class);
        MemberController controller = new MemberController(memberService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("Contract: GET /api/members/{id} must fulfill Attendance Service MemberDto contract")
    void verifyMemberContractForAttendanceServiceConsumer() throws Exception {
        // Given: Provider mock state matching the OpenFeign contract specification
        MemberResponse contractPayload = new MemberResponse(
                1L,
                "Alex Mercer",
                "+1-555-0192",
                "alex@pulsefit.com",
                "742 Evergreen Terrace, Springfield",
                "+1-555-9988",
                "ACTIVE",
                LocalDateTime.of(2026, 9, 19, 18, 0, 53)
        );

        when(memberService.getMemberById(1L)).thenReturn(contractPayload);

        // When / Then: Verify exact JSON contract schema, required keys, and data types
        mockMvc.perform(get("/api/members/1")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                // Contract Schema Constraints
                .andExpect(jsonPath("$.memberId", is(1)))
                .andExpect(jsonPath("$.name", is("Alex Mercer")))
                .andExpect(jsonPath("$.email", is("alex@pulsefit.com")))
                .andExpect(jsonPath("$.contact", is("+1-555-0192")))
                .andExpect(jsonPath("$.status", anyOf(is("ACTIVE"), is("INACTIVE"))))
                .andExpect(jsonPath("$.createdAt", notNullValue()));
    }

    @Test
    @DisplayName("Contract: GET /api/members/{id}/status must fulfill Turnstile fast-gate contract")
    void verifyMemberStatusContractForTurnstileFastGate() throws Exception {
        MemberResponse activeMember = new MemberResponse(
                2L,
                "Sarah Connor",
                "+1-555-0144",
                "sarah@pulsefit.com",
                "1204 Elm St",
                "+1-555-4433",
                "ACTIVE",
                LocalDateTime.now()
        );

        when(memberService.getMemberById(2L)).thenReturn(activeMember);

        mockMvc.perform(get("/api/members/2/status")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.memberId", is(2)))
                .andExpect(jsonPath("$.isActive", is(true)))
                .andExpect(jsonPath("$.status", is("ACTIVE")));
    }
}
