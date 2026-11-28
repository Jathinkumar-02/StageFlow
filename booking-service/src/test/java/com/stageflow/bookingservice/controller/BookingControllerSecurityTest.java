package com.stageflow.bookingservice.controller;

import com.stageflow.bookingservice.dto.BookingResponse;
import com.stageflow.bookingservice.dto.SeatResponse;
import com.stageflow.bookingservice.entity.BookingStatus;
import com.stageflow.bookingservice.entity.SeatStatus;
import com.stageflow.bookingservice.service.BookingService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;

import java.lang.reflect.Method;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingControllerSecurityTest {

    @Mock
    private BookingService bookingService;

    @InjectMocks
    private BookingController bookingController;

    private SeatResponse sampleSeat;
    private BookingResponse sampleBooking;

    @BeforeEach
    void setUp() {
        sampleSeat = new SeatResponse(1L, 10L, "A1", SeatStatus.AVAILABLE);
        sampleBooking = new BookingResponse(
                1L, 10L, 5L, 1L, "A1", "Test Event",
                BookingStatus.PENDING, LocalDateTime.now(), LocalDateTime.now()
        );
    }

    @Test
    void generateSeats_HasPreAuthorizeAdminAnnotation() throws NoSuchMethodException {
        Method method = BookingController.class.getMethod("generateSeats", Long.class);
        PreAuthorize preAuthorize = method.getAnnotation(PreAuthorize.class);

        assertNotNull(preAuthorize, "generateSeats must have @PreAuthorize annotation");
        assertEquals("hasRole('ADMIN')", preAuthorize.value(), "@PreAuthorize value must be hasRole('ADMIN')");
    }

    @Test
    void getSeatsByEvent_DoesNotHavePreAuthorizeAdmin_AllowsUserAccess() throws NoSuchMethodException {
        Method method = BookingController.class.getMethod("getSeatsByEvent", Long.class);
        PreAuthorize preAuthorize = method.getAnnotation(PreAuthorize.class);

        assertNull(preAuthorize, "getSeatsByEvent must not be restricted to ADMIN only");
    }

    @Test
    void getSeatsByEvent_ReturnsSeatList() {
        when(bookingService.getSeatsByEvent(10L)).thenReturn(List.of(sampleSeat));

        ResponseEntity<List<SeatResponse>> response = bookingController.getSeatsByEvent(10L);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals("A1", response.getBody().get(0).getSeatNumber());
    }

    @Test
    void generateSeats_WhenAdminCalls_ReturnsCreatedSeats() {
        when(bookingService.generateSeats(10L)).thenReturn(List.of(sampleSeat));

        ResponseEntity<List<SeatResponse>> response = bookingController.generateSeats(10L);

        assertNotNull(response);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        verify(bookingService).generateSeats(10L);
    }

    @Test
    void holdSeat_WhenCalled_ReturnsCreatedBooking() {
        when(bookingService.holdSeat(10L, 1L, 5L)).thenReturn(sampleBooking);

        ResponseEntity<BookingResponse> response = bookingController.holdSeat(10L, 1L, 5L);

        assertNotNull(response);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertEquals(BookingStatus.PENDING, response.getBody().getStatus());
        verify(bookingService).holdSeat(10L, 1L, 5L);
    }

    @Test
    void confirmBooking_WhenCalled_ReturnsConfirmedBooking() {
        sampleBooking.setStatus(BookingStatus.CONFIRMED);
        when(bookingService.confirmBooking(1L, 5L)).thenReturn(sampleBooking);

        ResponseEntity<BookingResponse> response = bookingController.confirmBooking(1L, 5L);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(BookingStatus.CONFIRMED, response.getBody().getStatus());
        verify(bookingService).confirmBooking(1L, 5L);
    }

    @Test
    void cancelBooking_WhenCalled_ReturnsCancelledBooking() {
        sampleBooking.setStatus(BookingStatus.CANCELLED);
        when(bookingService.cancelBooking(1L, 5L)).thenReturn(sampleBooking);

        ResponseEntity<BookingResponse> response = bookingController.cancelBooking(1L, 5L);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(BookingStatus.CANCELLED, response.getBody().getStatus());
        verify(bookingService).cancelBooking(1L, 5L);
    }

    @Test
    void getUserBookings_WhenCalled_ReturnsUserBookings() {
        when(bookingService.getUserBookings(5L)).thenReturn(List.of(sampleBooking));

        ResponseEntity<List<BookingResponse>> response = bookingController.getUserBookings(5L);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1, response.getBody().size());
        verify(bookingService).getUserBookings(5L);
    }
}
