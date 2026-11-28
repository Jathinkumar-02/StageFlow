package com.stageflow.bookingservice.service;

import com.stageflow.bookingservice.client.EventServiceClient;
import com.stageflow.bookingservice.dto.BookingResponse;
import com.stageflow.bookingservice.dto.EventResponse;
import com.stageflow.bookingservice.dto.SeatResponse;
import com.stageflow.bookingservice.entity.Booking;
import com.stageflow.bookingservice.entity.BookingStatus;
import com.stageflow.bookingservice.entity.Seat;
import com.stageflow.bookingservice.entity.SeatStatus;
import com.stageflow.bookingservice.repository.BookingRepository;
import com.stageflow.bookingservice.repository.SeatRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private SeatRepository seatRepository;

    @Mock
    private EventServiceClient eventServiceClient;

    @InjectMocks
    private BookingService bookingService;

    @Test
    void getSeatsByEvent_WhenNoSeatsExist_ReturnsEmptyListWithoutGeneratingSeats() {
        Long eventId = 99L;
        when(seatRepository.findByEventId(eventId)).thenReturn(Collections.emptyList());

        List<SeatResponse> result = bookingService.getSeatsByEvent(eventId);

        assertNotNull(result);
        assertTrue(result.isEmpty());
        // Verify that eventServiceClient was NEVER called to generate seats
        verify(eventServiceClient, never()).getEvent(anyLong());
        verify(seatRepository, never()).save(any());
    }

    /**
     * Critical regression test: cancelBooking must fetch the seat from the repository
     * before using it. Previously, 'seat' was used without being loaded → NullPointerException.
     */
    @Test
    void cancelBooking_ConfirmedStatus_FetchesSeatAndReleasesCapacity() {
        Long bookingId = 1L;
        Long userId = 10L;
        Long seatId = 5L;
        Long eventId = 2L;

        // Build a CONFIRMED booking
        Booking booking = new Booking();
        booking.setEventId(eventId);
        booking.setUserId(userId);
        booking.setSeatId(seatId);
        booking.setStatus(BookingStatus.CONFIRMED);

        // Build a BOOKED seat (seat was BOOKED for confirmed booking)
        Seat seat = new Seat();
        seat.setEventId(eventId);
        seat.setSeatNumber("A1");
        seat.setStatus(SeatStatus.BOOKED);

        EventResponse eventResponse = new EventResponse();
        eventResponse.setName("Test Event");

        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));
        when(seatRepository.findWithLockById(seatId)).thenReturn(Optional.of(seat));
        when(bookingRepository.save(any(Booking.class))).thenReturn(booking);
        when(eventServiceClient.getEvent(eventId)).thenReturn(eventResponse);

        BookingResponse result = bookingService.cancelBooking(bookingId, userId);

        assertNotNull(result);
        // Seat must have been fetched
        verify(seatRepository).findWithLockById(seatId);
        // Seat status must be AVAILABLE after cancel
        assertEquals(SeatStatus.AVAILABLE, seat.getStatus());
        // Capacity must be released
        verify(eventServiceClient).releaseCapacity(eventId);
        // Booking saved as CANCELLED
        assertEquals(BookingStatus.CANCELLED, booking.getStatus());
    }

    /**
     * Cancel a PENDING booking (hold phase): seat must be freed if held by the same user.
     */
    @Test
    void cancelBooking_PendingStatusHeldBySameUser_FreesSeatAndReleasesCapacity() {
        Long bookingId = 2L;
        Long userId = 20L;
        Long seatId = 7L;
        Long eventId = 3L;

        Booking booking = new Booking();
        booking.setEventId(eventId);
        booking.setUserId(userId);
        booking.setSeatId(seatId);
        booking.setStatus(BookingStatus.PENDING);

        Seat seat = new Seat();
        seat.setEventId(eventId);
        seat.setSeatNumber("B2");
        seat.setStatus(SeatStatus.HELD);
        seat.setHeldByUserId(userId);
        seat.setHoldExpiresAt(LocalDateTime.now().plusMinutes(3));

        EventResponse eventResponse = new EventResponse();
        eventResponse.setName("Test Event");

        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));
        when(seatRepository.findWithLockById(seatId)).thenReturn(Optional.of(seat));
        when(bookingRepository.save(any(Booking.class))).thenReturn(booking);
        when(eventServiceClient.getEvent(eventId)).thenReturn(eventResponse);

        BookingResponse result = bookingService.cancelBooking(bookingId, userId);

        assertNotNull(result);
        verify(seatRepository).findWithLockById(seatId);
        assertEquals(SeatStatus.AVAILABLE, seat.getStatus());
        assertNull(seat.getHeldByUserId());
        verify(eventServiceClient).releaseCapacity(eventId);
    }

    /**
     * Attempt to cancel a booking owned by a different user → IllegalArgumentException.
     */
    @Test
    void cancelBooking_DifferentUser_ThrowsIllegalArgumentException() {
        Long bookingId = 3L;
        Long ownerId = 100L;
        Long otherUserId = 200L;

        Booking booking = new Booking();
        booking.setUserId(ownerId);
        booking.setStatus(BookingStatus.CONFIRMED);

        when(bookingRepository.findById(bookingId)).thenReturn(Optional.of(booking));

        assertThrows(IllegalArgumentException.class,
                () -> bookingService.cancelBooking(bookingId, otherUserId));

        verify(seatRepository, never()).findWithLockById(anyLong());
        verify(eventServiceClient, never()).releaseCapacity(anyLong());
    }
}
