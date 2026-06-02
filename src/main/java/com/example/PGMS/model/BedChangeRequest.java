package com.example.PGMS.model;

import java.time.LocalDate;
import java.time.YearMonth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "bed_change_requests")
public class BedChangeRequest {

    public enum Status {
        REQUESTED,
        APPROVED,
        REJECTED,
        CANCELLED,
        COMPLETED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Column(nullable = false)
    private String purpose;

    // optional preference (can be null)
    private Integer preferredSharing;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    @Column(nullable = false)
    private LocalDate createdDate;
    
    @Column(length = 500)
    private String rejectionReason;
    
    @Column(name = "approved_bed_id")
    private Long approvedBedId;

    @Column(name = "effective_month")
    private YearMonth effectiveMonth;

    @Column(length = 500)
    private String approvalComment;


	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Tenant getTenant() {
		return tenant;
	}

	public void setTenant(Tenant tenant) {
		this.tenant = tenant;
	}

	public String getPurpose() {
		return purpose;
	}

	public void setPurpose(String purpose) {
		this.purpose = purpose;
	}

	public Integer getPreferredSharing() {
		return preferredSharing;
	}

	public void setPreferredSharing(Integer preferredSharing) {
		this.preferredSharing = preferredSharing;
	}

	public Status getStatus() {
		return status;
	}

	public void setStatus(Status status) {
		this.status = status;
	}

	public LocalDate getCreatedDate() {
		return createdDate;
	}

	public void setCreatedDate(LocalDate createdDate) {
		this.createdDate = createdDate;
	}

	public String getRejectionReason() {
		return rejectionReason;
	}

	public void setRejectionReason(String rejectionReason) {
		this.rejectionReason = rejectionReason;
	}

	public Long getApprovedBedId() {
		return approvedBedId;
	}

	public void setApprovedBedId(Long approvedBedId) {
		this.approvedBedId = approvedBedId;
	}

	public YearMonth getEffectiveMonth() {
		return effectiveMonth;
	}

	public void setEffectiveMonth(YearMonth effectiveMonth) {
		this.effectiveMonth = effectiveMonth;
	}

	public String getApprovalComment() {
		return approvalComment;
	}

	public void setApprovalComment(String approvalComment) {
		this.approvalComment = approvalComment;
	}
	
	

    
}

