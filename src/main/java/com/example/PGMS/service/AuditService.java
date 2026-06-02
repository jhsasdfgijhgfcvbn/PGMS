package com.example.PGMS.service;

import org.springframework.stereotype.Service;

import com.example.PGMS.model.AuditLog;
import com.example.PGMS.repository.AuditLogRepository;

@Service
public class AuditService {

	private final AuditLogRepository auditLogRepository;

	public AuditService(AuditLogRepository auditLogRepository) {
		this.auditLogRepository = auditLogRepository;
	}

	public void log(String actionType, String entityType, Long entityId, Long performedByUserId, String performedByRole,
			String oldValue, String newValue, Long targetUserId) {

		AuditLog log = new AuditLog();
		log.setActionType(actionType);
		log.setEntityType(entityType);
		log.setEntityId(entityId);
		log.setPerformedByUserId(performedByUserId);
		log.setPerformedByRole(performedByRole);
		log.setOldValue(oldValue);
		log.setNewValue(newValue);
		log.setTargetUserId(targetUserId);

		auditLogRepository.save(log);
	}
}
