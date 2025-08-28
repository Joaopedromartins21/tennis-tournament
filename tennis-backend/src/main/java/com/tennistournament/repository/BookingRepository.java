package com.tennistournament.repository;

import com.tennistournament.entity.Booking;
import com.tennistournament.entity.Court;
import com.tennistournament.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByPlayer1OrPlayer2(User player1, User player2);
    
    List<Booking> findByStatus(Booking.BookingStatus status);
    
    @Query("SELECT b FROM Booking b WHERE b.court = :court AND " +
           "((b.startTime <= :endTime AND b.endTime >= :startTime)) AND " +
           "b.status != 'CANCELLED'")
    List<Booking> findConflictingBookings(@Param("court") Court court, 
                                        @Param("startTime") LocalDateTime startTime, 
                                        @Param("endTime") LocalDateTime endTime);
    
    @Query("SELECT b FROM Booking b WHERE b.status = 'WAITING_OPPONENT' AND " +
           "b.startTime >= :currentTime ORDER BY b.startTime ASC")
    List<Booking> findAvailableBookings(@Param("currentTime") LocalDateTime currentTime);
}

