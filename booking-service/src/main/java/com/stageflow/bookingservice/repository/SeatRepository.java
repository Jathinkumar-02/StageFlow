package com.stageflow.bookingservice.repository;

import com.stageflow.bookingservice.entity.Seat;
import com.stageflow.bookingservice.entity.SeatStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Optional;

public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat> findByEventId(Long eventId);

    List<Seat> findByEventIdAndStatus(
            Long eventId,
            SeatStatus status
    );

    List<Seat> findByStatus(SeatStatus status);

    boolean existsByEventId(Long eventId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Seat> findWithLockById(Long id);
}
