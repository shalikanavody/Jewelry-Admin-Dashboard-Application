package com.jewelryadmin.service;

import com.jewelryadmin.entity.*;
import com.jewelryadmin.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditService {
    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public void log(String userEmail, String action, String entityType, Long entityId, String details) {
        User user = userEmail != null ? userRepository.findByEmail(userEmail).orElse(null) : null;
        AuditLog log = AuditLog.builder()
                .user(user)
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .details(details)
                .build();
        auditLogRepository.save(log);
    }
}
