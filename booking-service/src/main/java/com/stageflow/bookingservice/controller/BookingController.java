package com.stageflow.bookingservice.controller;

import com.stageflow.bookingservice.dto.BookingResponse;
import com.stageflow.bookingservice.dto.SeatResponse;
import com.stageflow.bookingservice.service.BookingService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // Get seats for an event
    @GetMapping("/seats/event/{eventId}")
    public ResponseEntity<List<SeatResponse>> getSeatsByEvent(
            @PathVariable Long eventId) {

        return ResponseEntity.ok(
                bookingService.getSeatsByEvent(eventId)
        );
    }

    // Generate seats for an event (ADMIN only)
    @PostMapping("/seats/generate/{eventId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SeatResponse>> generateSeats(
            @PathVariable Long eventId) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(bookingService.generateSeats(eventId));
    }

    // Hold a seat
    @PostMapping("/hold")
    public ResponseEntity<BookingResponse> holdSeat(
            @RequestParam Long eventId,
            @RequestParam Long seatId,
            @RequestParam Long userId) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                    bookingService.holdSeat(
                        eventId,
                        seatId,
                        userId
                    )
                );
    }

    // Confirm booking
    @PostMapping("/{bookingId}/confirm")
    public ResponseEntity<BookingResponse> confirmBooking(
            @PathVariable Long bookingId,
            @RequestParam Long userId) {

        return ResponseEntity.ok(
                bookingService.confirmBooking(
                        bookingId,
                        userId
                )
        );
    }

    // Cancel booking
    @PostMapping("/{bookingId}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(
            @PathVariable Long bookingId,
            @RequestParam Long userId) {

        return ResponseEntity.ok(
                bookingService.cancelBooking(
                        bookingId,
                        userId
                )
        );
    }

    // Get user's bookings
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<BookingResponse>> getUserBookings(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                bookingService.getUserBookings(userId)
        );
    }

    // Get booking by ID
    @GetMapping("/{bookingId}")
    public ResponseEntity<BookingResponse> getBooking(
            @PathVariable Long bookingId) {

        return ResponseEntity.ok(
                bookingService.getBooking(bookingId)
        );
    }
}
