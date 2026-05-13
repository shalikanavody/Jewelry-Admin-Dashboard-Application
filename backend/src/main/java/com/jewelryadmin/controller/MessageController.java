package com.jewelryadmin.controller;

import com.jewelryadmin.dto.*;
import com.jewelryadmin.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {
    private final MessageService messageService;
    private final AuditService auditService;

    @GetMapping
    public ResponseEntity<ApiResponse<?>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(messageService.findAll(page, size)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<?>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(messageService.findById(id)));
    }

    @PostMapping("/{id}/reply")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<?>> reply(@PathVariable Long id,
                                                 @Valid @RequestBody MessageReplyRequest req,
                                                 @AuthenticationPrincipal UserDetails user) {
        var message = messageService.reply(id, req, user.getUsername());
        auditService.log(user.getUsername(), "MESSAGE_REPLY", "Message", id, "{}");
        return ResponseEntity.ok(ApiResponse.ok("Reply sent", message));
    }
}
