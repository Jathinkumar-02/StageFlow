package com.stageflow.bookingservice.service;

import com.stageflow.bookingservice.client.EventServiceClient;
import com.stageflow.bookingservice.dto.BookingResponse;
import com.stageflow.bookingservice.dto.EventResponse;
import com.stageflow.bookingservice.dto.SeatResponse;
import com.stageflow.bookingservice.entity.Booking;
import com.stageflow.bookingservice.entity.BookingStatus;
import com.stageflow.bookingservice.entity.Seat;
import com.stageflow.bookingservice.entity.SeatStatus;
import com.stageflow.bookingservice.exception.ResourceNotFoundException;
import com.stageflow.bookingservice.repository.BookingRepository;
import com.stageflow.bookingservice.repository.SeatRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private static final Logger log = LoggerFactory.getLogger(BookingService.class);

    private final BookingRepository bookingRepository;
    private final SeatRepository seatRepository;
    private final EventServiceClient eventServiceClient;

    public BookingService(
            BookingRepository bookingRepository,
            SeatRepository seatRepository,
            EventServiceClient eventServiceClient) {

        this.bookingRepository = bookingRepository;
        this.seatRepository = seatRepository;
        this.eventServiceClient = eventServiceClient;
    }

    // =====================================================
    // SEAT MANAGEMENT & GENERATION
    // =====================================================

    @Transactional
    public List<SeatResponse> generateSeats(Long eventId) {
        EventResponse event = eventServiceClient.getEvent(eventId);
        if (event == null) {
            throw new RuntimeException("Event not found");
        }

        int capacity = (event.getCapacity() != null && event.getCapacity() > 0) ? event.getCapacity() : 50;

        List<Seat> existingSeats = seatRepository.findByEventId(eventId);

        // Count how many seats are already held/booked (should not be deleted)
        long activeSeats = existingSeats.stream()
                .filter(s -> s.getStatus() == SeatStatus.HELD || s.getStatus() == SeatStatus.BOOKED)
                .count();

        if (existingSeats.size() >= capacity) {
            // Seats already fully generated; return existing list
            return existingSeats.stream()
                    .map(SeatResponse::fromEntity)
                    .collect(Collectors.toList());
        }

        // Only add missing seats to fill up to capacity
        List<Seat> createdSeats = new ArrayList<>(existingSeats);
        int startIndex = existingSeats.size();

        for (int i = startIndex; i < capacity; i++) {
            char row = (char) ('A' + (i / 5));
            int col = (i % 5) + 1;
            String seatNumber = String.format("%c%d", row, col);

            Seat seat = new Seat();
            seat.setEventId(eventId);
            seat.setSeatNumber(seatNumber);
            seat.setStatus(SeatStatus.AVAILABLE);

            Seat saved = seatRepository.save(seat);
            createdSeats.add(saved);
        }

        return createdSeats.stream()
                .map(SeatResponse::fromEntity)
                .collect(Collectors.toList());
    }


    @Transactional
    public List<SeatResponse> getSeatsByEvent(Long eventId) {
        List<Seat> seats = seatRepository.findByEventId(eventId);
        if (seats.isEmpty()) {
            return java.util.Collections.emptyList();
        }

        LocalDateTime now = LocalDateTime.now();
        for (Seat seat : seats) {
            if (seat.getStatus() == SeatStatus.HELD
                    && seat.getHoldExpiresAt() != null
                    && seat.getHoldExpiresAt().isBefore(now)) {
                
                seat.setStatus(SeatStatus.AVAILABLE);
                seat.setHeldByUserId(null);
                seat.setHoldExpiresAt(null);
                seatRepository.save(seat);

                Optional<Booking> pendingBooking = bookingRepository.findBySeatIdAndStatus(seat.getId(), BookingStatus.PENDING);
                if (pendingBooking.isPresent()) {
                    Booking b = pendingBooking.get();
                    b.setStatus(BookingStatus.EXPIRED);
                    bookingRepository.save(b);
                }

                try {
                    eventServiceClient.releaseCapacity(eventId);
                } catch (Exception e) {
                    log.warn("Failed to release capacity for event {}: {}", eventId, e.getMessage());
                }
            }
        }

        return seatRepository.findByEventId(eventId).stream()
                .map(SeatResponse::fromEntity)
                .collect(Collectors.toList());
    }

    // =====================================================
    // HOLD SEAT
    // =====================================================

    @Transactional
    public BookingResponse holdSeat(
            Long eventId,
            Long seatId,
            Long userId) {

        EventResponse event = eventServiceClient.getEvent(eventId);
        if (event == null) {
            throw new RuntimeException("Event not found");
        }

        Seat seat = seatRepository.findWithLockById(seatId)
                .orElseThrow(() -> new ResourceNotFoundException("Seat not found with id: " + seatId));

        if (!seat.getEventId().equals(eventId)) {
            throw new IllegalArgumentException("Seat does not belong to event #" + eventId);
        }

        // Check whether an existing hold on this seat has expired
        if (seat.getStatus() == SeatStatus.HELD
                && seat.getHoldExpiresAt() != null
                && seat.getHoldExpiresAt().isBefore(LocalDateTime.now())) {

            seat.setStatus(SeatStatus.AVAILABLE);
            seat.setHeldByUserId(null);
            seat.setHoldExpiresAt(null);
            seatRepository.save(seat);

            Optional<Booking> pendingBooking = bookingRepository.findBySeatIdAndStatus(seatId, BookingStatus.PENDING);
            if (pendingBooking.isPresent()) {
                Booking b = pendingBooking.get();
                b.setStatus(BookingStatus.EXPIRED);
                bookingRepository.save(b);
            }

            try {
                eventServiceClient.releaseCapacity(eventId);
            } catch (Exception e) {
                log.warn("Failed to release capacity during hold cleanup for event {}: {}", eventId, e.getMessage());
            }
        }

        // Seat must be available
        if (seat.getStatus() != SeatStatus.AVAILABLE) {
            throw new IllegalStateException("Seat " + seat.getSeatNumber() + " is not available");
        }

        // Reserve Event capacity first
        eventServiceClient.reserveCapacity(eventId);

        try {
            // Hold for 5 minutes
            seat.setStatus(SeatStatus.HELD);
            seat.setHeldByUserId(userId);
            seat.setHoldExpiresAt(LocalDateTime.now().plusMinutes(5));
            seatRepository.save(seat);

            // Create booking
            Booking booking = new Booking();
            booking.setEventId(eventId);
            booking.setUserId(userId);
            booking.setSeatId(seatId);
            booking.setStatus(BookingStatus.PENDING);

            Booking savedBooking = bookingRepository.save(booking);

            return BookingResponse.fromEntity(savedBooking, seat.getSeatNumber(), event.getName());

        } catch (Exception ex) {
            // Compensate capacity if local DB operation fails
            try {
                eventServiceClient.releaseCapacity(eventId);
            } catch (Exception e) {
                log.error("Failed to release capacity after hold failure for event {}: {}", eventId, e.getMessage());
            }
            throw ex;
        }
    }

    // =====================================================
    // CONFIRM BOOKING
    // =====================================================

    @Transactional
    public BookingResponse confirmBooking(
            Long bookingId,
            Long userId) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (!booking.getUserId().equals(userId)) {
            throw new IllegalArgumentException("You cannot confirm this booking");
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Booking cannot be confirmed (current status: " + booking.getStatus() + ")");
        }

        Seat seat = seatRepository.findWithLockById(booking.getSeatId())
                .orElseThrow(() -> new ResourceNotFoundException("Seat not found with id: " + booking.getSeatId()));

        // Check hold ownership
        if (seat.getStatus() != SeatStatus.HELD
                || !userId.equals(seat.getHeldByUserId())) {
            throw new IllegalStateException("Seat is not held by this user");
        }

        // Check expiration
        if (seat.getHoldExpiresAt() == null
                || seat.getHoldExpiresAt().isBefore(LocalDateTime.now())) {

            seat.setStatus(SeatStatus.AVAILABLE);
            seat.setHeldByUserId(null);
            seat.setHoldExpiresAt(null);

            booking.setStatus(BookingStatus.EXPIRED);

            seatRepository.save(seat);
            bookingRepository.save(booking);

            try {
                eventServiceClient.releaseCapacity(booking.getEventId());
            } catch (Exception e) {
                log.warn("Failed to release capacity for expired hold on event {}: {}", booking.getEventId(), e.getMessage());
            }

            throw new IllegalStateException("Seat hold has expired");
        }

        // Confirm booking and seat
        seat.setStatus(SeatStatus.BOOKED);
        seat.setHeldByUserId(null);
        seat.setHoldExpiresAt(null);

        booking.setStatus(BookingStatus.CONFIRMED);

        seatRepository.save(seat);
        Booking savedBooking = bookingRepository.save(booking);

        String eventName = getEventNameSafely(booking.getEventId());
        return BookingResponse.fromEntity(savedBooking, seat.getSeatNumber(), eventName);
    }

    // =====================================================
    // CANCEL BOOKING
    // =====================================================

    @Transactional
    public BookingResponse cancelBooking(
            Long bookingId,
            Long userId) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (!booking.getUserId().equals(userId)) {
            throw new IllegalArgumentException("You cannot cancel this booking");
        }

        if (booking.getStatus() != BookingStatus.CONFIRMED
                && booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalStateException("Booking cannot be cancelled (current status: " + booking.getStatus() + ")");
        }

        // FIX: Fetch the seat associated with this booking (was missing, caused NullPointerException)
        Seat seat = seatRepository.findWithLockById(booking.getSeatId())
                .orElseThrow(() -> new ResourceNotFoundException("Seat not found with id: " + booking.getSeatId()));

        boolean shouldReleaseCapacity = false;

        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            seat.setStatus(SeatStatus.AVAILABLE);
            seat.setHeldByUserId(null);
            seat.setHoldExpiresAt(null);
            seatRepository.save(seat);
            shouldReleaseCapacity = true;
        } else if (booking.getStatus() == BookingStatus.PENDING) {
            if (seat.getStatus() == SeatStatus.HELD && userId.equals(seat.getHeldByUserId())) {
                seat.setStatus(SeatStatus.AVAILABLE);
                seat.setHeldByUserId(null);
                seat.setHoldExpiresAt(null);
                seatRepository.save(seat);
                shouldReleaseCapacity = true;
            }
        }

        booking.setStatus(BookingStatus.CANCELLED);
        Booking savedBooking = bookingRepository.save(booking);

        if (shouldReleaseCapacity) {
            try {
                eventServiceClient.releaseCapacity(booking.getEventId());
            } catch (Exception e) {
                log.warn("Failed to release capacity on cancellation for event {}: {}", booking.getEventId(), e.getMessage());
            }
        }

        String eventName = getEventNameSafely(booking.getEventId());
        return BookingResponse.fromEntity(savedBooking, seat.getSeatNumber(), eventName);
    }

    // =====================================================
    // EXPIRE OLD HOLDS (SCHEDULER)
    // =====================================================

    @Transactional
    public void expireHolds() {
        List<Seat> heldSeats = seatRepository.findByStatus(SeatStatus.HELD);
        LocalDateTime now = LocalDateTime.now();

        for (Seat seat : heldSeats) {
            if (seat.getHoldExpiresAt() != null && seat.getHoldExpiresAt().isBefore(now)) {
                seat.setStatus(SeatStatus.AVAILABLE);
                seat.setHeldByUserId(null);
                seat.setHoldExpiresAt(null);
                seatRepository.save(seat);

                Optional<Booking> pendingBooking = bookingRepository.findBySeatIdAndStatus(seat.getId(), BookingStatus.PENDING);
                if (pendingBooking.isPresent()) {
                    Booking booking = pendingBooking.get();
                    booking.setStatus(BookingStatus.EXPIRED);
                    bookingRepository.save(booking);
                }

                try {
                    eventServiceClient.releaseCapacity(seat.getEventId());
                } catch (Exception e) {
                    log.warn("Scheduler failed to release capacity for event {}: {}", seat.getEventId(), e.getMessage());
                }
            }
        }
    }

    // =====================================================
    // GET USER BOOKINGS
    // =====================================================

    @Transactional(readOnly = true)
    public List<BookingResponse> getUserBookings(Long userId) {
        List<Booking> bookings = bookingRepository.findByUserId(userId);
        return bookings.stream().map(booking -> {
            String seatNumber = seatRepository.findById(booking.getSeatId())
                    .map(Seat::getSeatNumber)
                    .orElse(String.valueOf(booking.getSeatId()));
            String eventName = getEventNameSafely(booking.getEventId());
            return BookingResponse.fromEntity(booking, seatNumber, eventName);
        }).collect(Collectors.toList());
    }

    // =====================================================
    // GET BOOKING BY ID
    // =====================================================

    @Transactional(readOnly = true)
    public BookingResponse getBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        String seatNumber = seatRepository.findById(booking.getSeatId())
                .map(Seat::getSeatNumber)
                .orElse(String.valueOf(booking.getSeatId()));
        String eventName = getEventNameSafely(booking.getEventId());

        return BookingResponse.fromEntity(booking, seatNumber, eventName);
    }

    private String getEventNameSafely(Long eventId) {
        try {
            EventResponse event = eventServiceClient.getEvent(eventId);
            if (event != null && event.getName() != null) {
                return event.getName();
            }
        } catch (Exception e) {
            log.warn("Could not fetch event name for eventId {}: {}", eventId, e.getMessage());
        }
        return "Event #" + eventId;
    }
}
