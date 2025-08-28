package com.tennistournament.service;

import com.tennistournament.dto.BookingRequest;
import com.tennistournament.dto.BookingResponse;
import com.tennistournament.entity.Booking;
import com.tennistournament.entity.Court;
import com.tennistournament.entity.User;
import com.tennistournament.repository.BookingRepository;
import com.tennistournament.repository.CourtRepository;
import com.tennistournament.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private CourtRepository courtRepository;

    @Autowired
    private UserRepository userRepository;

    public ResponseEntity<?> createBooking(BookingRequest bookingRequest, String username) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (!userOpt.isPresent()) {
            return ResponseEntity.badRequest().body("User not found");
        }

        Optional<Court> courtOpt = courtRepository.findById(bookingRequest.getCourtId());
        if (!courtOpt.isPresent()) {
            return ResponseEntity.badRequest().body("Court not found");
        }

        Court court = courtOpt.get();
        User user = userOpt.get();

        // Check for conflicting bookings
        List<Booking> conflicts = bookingRepository.findConflictingBookings(
                court, bookingRequest.getStartTime(), bookingRequest.getEndTime());

        if (!conflicts.isEmpty()) {
            return ResponseEntity.badRequest().body("Time slot is already booked");
        }

        // Validate booking time
        if (bookingRequest.getStartTime().isBefore(LocalDateTime.now())) {
            return ResponseEntity.badRequest().body("Cannot book in the past");
        }

        if (bookingRequest.getEndTime().isBefore(bookingRequest.getStartTime())) {
            return ResponseEntity.badRequest().body("End time must be after start time");
        }

        Booking booking = new Booking(court, user, bookingRequest.getStartTime(), bookingRequest.getEndTime());
        bookingRepository.save(booking);

        return ResponseEntity.ok(new BookingResponse(booking));
    }

    public List<BookingResponse> getAvailableBookings() {
        List<Booking> availableBookings = bookingRepository.findAvailableBookings(LocalDateTime.now());
        return availableBookings.stream()
                .map(BookingResponse::new)
                .collect(Collectors.toList());
    }

    public ResponseEntity<?> joinBooking(Long bookingId, String username) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (!userOpt.isPresent()) {
            return ResponseEntity.badRequest().body("User not found");
        }

        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (!bookingOpt.isPresent()) {
            return ResponseEntity.badRequest().body("Booking not found");
        }

        Booking booking = bookingOpt.get();
        User user = userOpt.get();

        if (booking.getPlayer1().getId().equals(user.getId())) {
            return ResponseEntity.badRequest().body("Cannot join your own booking");
        }

        if (booking.getPlayer2() != null) {
            return ResponseEntity.badRequest().body("Booking already has an opponent");
        }

        if (booking.getStatus() != Booking.BookingStatus.WAITING_OPPONENT) {
            return ResponseEntity.badRequest().body("Booking is not available for joining");
        }

        booking.setPlayer2(user);
        booking.setStatus(Booking.BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        return ResponseEntity.ok(new BookingResponse(booking));
    }

    public List<BookingResponse> getUserBookings(String username) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (!userOpt.isPresent()) {
            return List.of();
        }

        User user = userOpt.get();
        List<Booking> userBookings = bookingRepository.findByPlayer1OrPlayer2(user, user);
        return userBookings.stream()
                .map(BookingResponse::new)
                .collect(Collectors.toList());
    }
}

