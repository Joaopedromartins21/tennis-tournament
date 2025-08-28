package com.tennistournament.dto;

import javax.validation.constraints.NotNull;
import java.time.LocalDateTime;

public class BookingRequest {
    @NotNull
    private Long courtId;

    @NotNull
    private LocalDateTime startTime;

    @NotNull
    private LocalDateTime endTime;

    public BookingRequest() {}

    public BookingRequest(Long courtId, LocalDateTime startTime, LocalDateTime endTime) {
        this.courtId = courtId;
        this.startTime = startTime;
        this.endTime = endTime;
    }

    // Getters and Setters
    public Long getCourtId() { return courtId; }
    public void setCourtId(Long courtId) { this.courtId = courtId; }

    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }

    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
}

