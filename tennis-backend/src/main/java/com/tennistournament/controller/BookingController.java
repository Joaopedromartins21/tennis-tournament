package com.tennistournament.controller;

import com.tennistournament.dto.BookingRequest;
import com.tennistournament.dto.BookingResponse;
import com.tennistournament.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @PostMapping
    public ResponseEntity<?> createBooking(@Valid @RequestBody BookingRequest bookingRequest,
                                         Authentication authentication) {
        return bookingService.createBooking(bookingRequest, authentication.getName());
    }

    @GetMapping("/available")
    public ResponseEntity<List<BookingResponse>> getAvailableBookings() {
        List<BookingResponse> availableBookings = bookingService.getAvailableBookings();
        return ResponseEntity.ok(availableBookings);
    }

    @PostMapping("/{id}/join")
    public ResponseEntity<?> joinBooking(@PathVariable Long id, Authentication authentication) {
        return bookingService.joinBooking(id, authentication.getName());
    }

    @GetMapping("/my")
    public ResponseEntity<List<BookingResponse>> getUserBookings(Authentication authentication) {
        List<BookingResponse> userBookings = bookingService.getUserBookings(authentication.getName());
        return ResponseEntity.ok(userBookings);
    }
}

