package com.example.PGMS.dto;

import com.example.PGMS.model.Complaint.ComplaintStatus;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ComplaintStatusUpdateDTO {
	
	@NotNull
    private ComplaintStatus status;
    private String note;
}
