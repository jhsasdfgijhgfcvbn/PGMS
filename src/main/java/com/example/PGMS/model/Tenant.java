package com.example.PGMS.model;

import java.time.LocalDate;
import java.util.List;

import jakarta.persistence.*;

@Entity
@Table(name = "tenants")
public class Tenant {
	
	public enum TenantStatus {
	    ACTIVE,
	    NOTICE_PERIOD,
	    EXIT_PENDING_SETTLEMENT,
	    EXITED,
	    EXIT_WITH_DUES,
	    PENDING_ASSIGNMENT
	}
	
	public enum TenantType {
	    DAILY,
	    MONTHLY
	}

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 15, unique=true)
    private String phone;

    @Column(nullable = false)
    private LocalDate joinDate;

    private LocalDate exitDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TenantStatus status;
    
    @Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private TenantType tenantType;
    
    @Column(nullable = false)
    private double advanceAmount;

    @Column(nullable = false)
    private double refundableAdvance=0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bed_id", unique = true)
    private Bed bed;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.PERSIST)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;
    
    @OneToMany(mappedBy = "tenant", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Absence> absences;
    
    @OneToMany(mappedBy = "tenant", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Rent> rents;
    
    private double pendingDeduction = 0.0;
    
 // ================= EXIT TRACKING =================

    @Column(name = "notice_given_date")
    private LocalDate noticeGivenDate;

    @Column(name = "last_revoke_date")
    private LocalDate lastRevokeDate;

    @Column(name = "last_revoke_reason")
    private String lastRevokeReason;
    
    @Column(name = "last_room_id")
    private Long lastRoomId;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getPhone() {
		return phone;
	}

	public void setPhone(String phone) {
		this.phone = phone;
	}

	public LocalDate getJoinDate() {
		return joinDate;
	}

	public void setJoinDate(LocalDate joinDate) {
		this.joinDate = joinDate;
	}

	public LocalDate getExitDate() {
		return exitDate;
	}

	public void setExitDate(LocalDate exitDate) {
		this.exitDate = exitDate;
	}

	public TenantStatus getStatus() {
		return status;
	}

	public void setStatus(TenantStatus status) {
		this.status = status;
	}

	public Bed getBed() {
		return bed;
	}

	public void setBed(Bed bed) {
		this.bed = bed;
	}

	public User getUser() {
		return user;
	}

	public void setUser(User user) {
		this.user = user;
	}

	public double getAdvanceAmount() {
		return advanceAmount;
	}

	public void setAdvanceAmount(double advanceAmount) {
		this.advanceAmount = advanceAmount;
	}

	public double getRefundableAdvance() {
		return refundableAdvance;
	}

	public void setRefundableAdvance(double refundableAdvance) {
		this.refundableAdvance = refundableAdvance;
	}

	public TenantType getTenantType() {
		return tenantType;
	}

	public void setTenantType(TenantType tenantType) {
		this.tenantType = tenantType;
	}

	public double getPendingDeduction() {
		return pendingDeduction;
	}

	public void setPendingDeduction(double pendingDeduction) {
		this.pendingDeduction = pendingDeduction;
	}

	public List<Absence> getAbsences() {
		return absences;
	}

	public void setAbsences(List<Absence> absences) {
		this.absences = absences;
	}

	public List<Rent> getRents() {
		return rents;
	}

	public void setRents(List<Rent> rents) {
		this.rents = rents;
	}

	public LocalDate getNoticeGivenDate() {
		return noticeGivenDate;
	}

	public void setNoticeGivenDate(LocalDate noticeGivenDate) {
		this.noticeGivenDate = noticeGivenDate;
	}

	public LocalDate getLastRevokeDate() {
		return lastRevokeDate;
	}

	public void setLastRevokeDate(LocalDate lastRevokeDate) {
		this.lastRevokeDate = lastRevokeDate;
	}

	public String getLastRevokeReason() {
		return lastRevokeReason;
	}

	public void setLastRevokeReason(String lastRevokeReason) {
		this.lastRevokeReason = lastRevokeReason;
	}

	public Long getLastRoomId() {
		return lastRoomId;
	}

	public void setLastRoomId(Long lastRoomId) {
		this.lastRoomId = lastRoomId;
	}
    
	
	
    
}

