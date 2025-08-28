package com.tennistournament.dto;

import com.tennistournament.entity.Booking;
import java.time.LocalDateTime;

public class BookingResponse {
    private Long id;
    private Long courtId;
    private String courtName;
    private Long player1Id;
    private String player1Name;
    private Long player2Id;
    private String player2Name;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String status;
    private LocalDateTime createdAt;

    public BookingResponse() {}

    public BookingResponse(Booking booking) {
        this.id = booking.getId();
        this.courtId = booking.getCourt().getId();
        this.courtName = booking.getCourt().getName();
        this.player1Id = booking.getPlayer1().getId();
        this.player1Name = booking.getPlayer1().getFirstName() + " " + booking.getPlayer1().getLastName();
        if (booking.getPlayer2() != null) {
            this.player2Id = booking.getPlayer2().getId();
            this.player2Name = booking.getPlayer2().getFirstName() + " " + booking.getPlayer2().getLastName();
        }
        this.startTime = booking.getStartTime();
        this.endTime = booking.getEndTime();
        this.status = booking.getStatus().name();
        this.createdAt = booking.getCreatedAt();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getCourtId() { return courtId; }
    public void setCourtId(Long courtId) { this.courtId = courtId; }

    public String getCourtName() { return courtName; }
    public void setCourtName(String courtName) { this.courtName = courtName; }

    public Long getPlayer1Id() { return player1Id; }
    public void setPlayer1Id(Long player1Id) { this.player1Id = player1Id; }

    public String getPlayer1Name() { return player1Name; }
    public void setPlayer1Name(String player1Name) { this.player1Name = player1Name; }

    public Long getPlayer2Id() { return player2Id; }
    public void setPlayer2Id(Long player2Id) { this.player2Id = player2Id; }

    public String getPlayer2Name() { return player2Name; }
    public void setPlayer2Name(String player2Name) { this.player2Name = player2Name; }

    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }

    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

