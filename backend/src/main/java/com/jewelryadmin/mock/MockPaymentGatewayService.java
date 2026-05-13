package com.jewelryadmin.mock;

import lombok.*;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.Random;
import java.util.UUID;

@Service
public class MockPaymentGatewayService {
    private static final Random RNG = new Random();

    public GatewayResult processPayment(BigDecimal amount, String method) {
        simulateGatewayDelay();
        if (simulateRandomFailure()) {
            return GatewayResult.failed("Gateway timeout: unable to process payment");
        }
        String transactionId = "TXN-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
        return GatewayResult.success(transactionId, "Payment processed successfully");
    }

    public GatewayResult processRefund(String transactionId, BigDecimal amount) {
        simulateGatewayDelay();
        if (simulateRandomFailure()) {
            return GatewayResult.failed("Refund gateway error: transaction not found");
        }
        String refundId = "RFD-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
        return GatewayResult.success(refundId, "Refund processed successfully");
    }

    public GatewayResult getTransactionStatus(String transactionId) {
        simulateGatewayDelay();
        return GatewayResult.success(transactionId, "COMPLETED");
    }

    private void simulateGatewayDelay() {
        try {
            Thread.sleep(500);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private boolean simulateRandomFailure() {
        return RNG.nextDouble() < 0.05;
    }

    @Data @AllArgsConstructor
    public static class GatewayResult {
        private boolean success;
        private String transactionId;
        private String message;

        public static GatewayResult success(String txId, String msg) {
            return new GatewayResult(true, txId, msg);
        }

        public static GatewayResult failed(String msg) {
            return new GatewayResult(false, null, msg);
        }
    }
}
