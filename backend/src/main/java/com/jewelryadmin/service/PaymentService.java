package com.jewelryadmin.service;

import com.jewelryadmin.dto.RefundRequest;
import com.jewelryadmin.entity.*;
import com.jewelryadmin.exception.ResourceNotFoundException;
import com.jewelryadmin.mock.MockPaymentGatewayService;
import com.jewelryadmin.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PaymentService {
    private final PaymentRepository paymentRepository;
    private final RefundRepository refundRepository;
    private final UserRepository userRepository;
    private final MockPaymentGatewayService mockGateway;
    private final SimpMessagingTemplate messagingTemplate;

    public Page<Payment> findAll(String status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (status != null && !status.isBlank()) {
            return paymentRepository.findByStatus(
                    Payment.PaymentStatus.valueOf(status.toUpperCase()), pageable);
        }
        return paymentRepository.findAll(pageable);
    }

    public Payment findById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found: " + id));
    }

    @Transactional
    public Payment updateStatus(Long id, String status, String userEmail) {
        Payment payment = findById(id);
        Payment.PaymentStatus newStatus = Payment.PaymentStatus.valueOf(status.toUpperCase());
        payment.setStatus(newStatus);
        User user = userRepository.findByEmail(userEmail).orElse(null);
        payment.setProcessedBy(user);
        Payment saved = paymentRepository.save(payment);
        messagingTemplate.convertAndSend("/topic/payments",
                Map.of("paymentId", id, "status", status, "updatedAt", LocalDateTime.now().toString()));
        return saved;
    }

    @Transactional
    public Refund processRefund(Long paymentId, RefundRequest req, String userEmail) {
        Payment payment = findById(paymentId);
        if (payment.getStatus() != Payment.PaymentStatus.COMPLETED) {
            throw new IllegalStateException("Only completed payments can be refunded");
        }
        MockPaymentGatewayService.GatewayResult result =
                mockGateway.processRefund(payment.getMockTransactionId(), req.getAmount());
        User user = userRepository.findByEmail(userEmail).orElse(null);
        Refund refund = Refund.builder()
                .payment(payment)
                .amount(req.getAmount())
                .reason(req.getReason())
                .status(result.isSuccess() ? Refund.RefundStatus.COMPLETED : Refund.RefundStatus.FAILED)
                .processedBy(user)
                .build();
        if (result.isSuccess()) {
            payment.setStatus(Payment.PaymentStatus.REFUNDED);
            paymentRepository.save(payment);
        }
        return refundRepository.save(refund);
    }
}
