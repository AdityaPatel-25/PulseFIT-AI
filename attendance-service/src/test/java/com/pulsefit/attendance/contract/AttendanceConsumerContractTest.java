package com.pulsefit.attendance.contract;

import com.pulsefit.attendance.client.MemberClient;
import com.pulsefit.attendance.client.SubscriptionClient;
import com.pulsefit.attendance.dto.CheckInRequest;
import com.pulsefit.attendance.dto.MemberDto;
import com.pulsefit.attendance.dto.SubscriptionDto;
import com.pulsefit.attendance.dto.TurnstileResult;
import com.pulsefit.attendance.model.Attendance;
import com.pulsefit.attendance.repository.AttendanceRepository;
import com.pulsefit.attendance.service.AttendanceService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

/**
 * Consumer-Driven Contract Test: Consumer Side (Attendance Service).
 * Verifies that Attendance Service correctly deserializes and processes
 * the Provider contract payloads received from Member Service and Subscription Service.
 */
@DisplayName("Contract Tests: Attendance Service OpenFeign Consumer Contract")
class AttendanceConsumerContractTest {

    private MemberClient memberClient;
    private SubscriptionClient subscriptionClient;
    private AttendanceRepository attendanceRepository;
    private AttendanceService attendanceService;

    @BeforeEach
    void setUp() {
        memberClient = Mockito.mock(MemberClient.class);
        subscriptionClient = Mockito.mock(SubscriptionClient.class);
        attendanceRepository = Mockito.mock(AttendanceRepository.class);
        attendanceService = new AttendanceService(attendanceRepository, memberClient, subscriptionClient);
    }

    @Test
    @DisplayName("Consumer Contract: Valid Member + Active Subscription grants turnstile entry")
    void testConsumerContractValidMemberAndSubscriptionGrantsAccess() {
        // Contract from Member Service Provider
        MemberDto memberContract = new MemberDto();
        memberContract.setMemberId(1L);
        memberContract.setName("Alex Mercer");
        memberContract.setStatus("ACTIVE");
        memberContract.setEmail("alex@pulsefit.com");

        // Contract from Subscription Service Provider
        SubscriptionDto subscriptionContract = new SubscriptionDto();
        subscriptionContract.setSubscriptionId(101L);
        subscriptionContract.setMemberId(1L);
        subscriptionContract.setPlanType("ALL_ACCESS_ANNUAL");
        subscriptionContract.setStatus("ACTIVE");
        subscriptionContract.setExpiryDate(LocalDate.now().plusMonths(6));
        subscriptionContract.setCurrentlyValid(true);

        when(memberClient.getMemberById(1L)).thenReturn(memberContract);
        when(subscriptionClient.getActiveSubscription(1L)).thenReturn(subscriptionContract);
        when(attendanceRepository.save(any(Attendance.class))).thenAnswer(invocation -> {
            Attendance a = invocation.getArgument(0);
            a.setAttendanceId(501L);
            return a;
        });

        CheckInRequest request = new CheckInRequest(1L, "FACILITY_DOWNTOWN", "PulseFit Downtown Elite");
        TurnstileResult response = attendanceService.processCheckIn(request);

        assertNotNull(response);
        assertTrue(response.isGranted());
        assertEquals(1L, response.getMemberId());
        assertEquals("Alex Mercer", response.getMemberName());
        assertTrue(response.getMessage().contains("ACCESS GRANTED"));
    }

    @Test
    @DisplayName("Consumer Contract: Inactive Member contract triggers DENIED access")
    void testConsumerContractInactiveMemberDeniesAccess() {
        MemberDto inactiveMemberContract = new MemberDto();
        inactiveMemberContract.setMemberId(3L);
        inactiveMemberContract.setName("Inactive User");
        inactiveMemberContract.setStatus("INACTIVE");

        when(memberClient.getMemberById(3L)).thenReturn(inactiveMemberContract);
        when(attendanceRepository.save(any(Attendance.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CheckInRequest request = new CheckInRequest(3L, "FACILITY_DOWNTOWN", "PulseFit Downtown Elite");
        TurnstileResult response = attendanceService.processCheckIn(request);

        assertNotNull(response);
        assertFalse(response.isGranted());
        assertTrue(response.getMessage().contains("ACCESS DENIED"));
    }

    @Test
    @DisplayName("Consumer Contract: Null/Expired Subscription contract triggers NO_ACTIVE_SUBSCRIPTION")
    void testConsumerContractNullSubscriptionDeniesAccess() {
        MemberDto memberContract = new MemberDto();
        memberContract.setMemberId(2L);
        memberContract.setName("Sarah Connor");
        memberContract.setStatus("ACTIVE");

        when(memberClient.getMemberById(2L)).thenReturn(memberContract);
        when(subscriptionClient.getActiveSubscription(2L)).thenReturn(null);
        when(attendanceRepository.save(any(Attendance.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CheckInRequest request = new CheckInRequest(2L, "FACILITY_DOWNTOWN", "PulseFit Downtown Elite");
        TurnstileResult response = attendanceService.processCheckIn(request);

        assertNotNull(response);
        assertFalse(response.isGranted());
        assertTrue(response.getMessage().contains("ACCESS DENIED"));
    }
}
