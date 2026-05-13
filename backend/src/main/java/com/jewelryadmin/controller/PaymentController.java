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
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {
    private final PaymentService paymentService;
    private final AuditService auditService;

    @GetMapping
    public ResponseEntity<ApiResponse<?>> list(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.findAll(status, page, size)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<?>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.findById(id)));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<?>> updateStatus(@PathVariable Long id,
                                                        @RequestBody Map<String, String> body,
                                                        @AuthenticationPrincipal UserDetails user) {
        var payment = paymentService.updateStatus(id, body.get("status"), user.getUsername());
        auditService.log(user.getUsername(), "PAYMENT_STATUS_CHANGE", "Payment", id, "{}");
        return ResponseEntity.ok(ApiResponse.ok("Status updated", payment));
    }

    @PostMapping("/{id}/refund")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<?>> refund(@PathVariable Long id,
                                                  @Valid @RequestBody RefundRequest req,
                                                  @AuthenticationPrincipal UserDetails user) {
        var refund = paymentService.processRefund(id, req, user.getUsername());
        auditService.log(user.getUsername(), "REFUND_PROCESSED", "Refund", refund.getId(),
                "{\"amount\":\"" + req.getAmount() + "\"}");
        return ResponseEntity.ok(ApiResponse.ok("Refund processed", refund));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<?>> history(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.findAll(null, page, size)));
    }
}
