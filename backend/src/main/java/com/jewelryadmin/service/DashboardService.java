package com.jewelryadmin.service;

import com.jewelryadmin.repository.*;
import lombok.*;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final MessageRepository messageRepository;
    private final AuditLogRepository auditLogRepository;
    private final OrderItemRepository orderItemRepository;

    public Map<String, Object> getStats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalProducts", productRepository.countByActiveTrue());
        stats.put("totalUsers", userRepository.count());
        stats.put("totalOrders", orderRepository.count());
        BigDecimal revenue = orderRepository.totalRevenue();
        stats.put("totalRevenue", revenue != null ? revenue : BigDecimal.ZERO);
        stats.put("unreadMessages", messageRepository.countByReadFalse());
        return stats;
    }

    public List<Map<String, Object>> getRecentActivity() {
        return auditLogRepository.findAllByOrderByCreatedAtDesc(
                org.springframework.data.domain.PageRequest.of(0, 10)
        ).stream().map(log -> {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", log.getId());
            entry.put("action", log.getAction());
            entry.put("entityType", log.getEntityType());
            entry.put("entityId", log.getEntityId());
            entry.put("user", log.getUser() != null ? log.getUser().getName() : "System");
            entry.put("createdAt", log.getCreatedAt());
            return entry;
        }).toList();
    }

    public List<Map<String, Object>> getRevenueChart(int days) {
        LocalDateTime from = LocalDateTime.now().minusDays(days);
        List<Object[]> raw = orderRepository.revenueByDay(from);
        return raw.stream().map(row -> {
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("date", row[0].toString());
            point.put("revenue", row[1]);
            return point;
        }).toList();
    }

    public List<Map<String, Object>> getOrderStatusChart() {
        return orderRepository.countByStatus().stream().map(row -> {
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("status", row[0].toString());
            point.put("count", row[1]);
            return point;
        }).toList();
    }

    public List<Map<String, Object>> getTopProducts() {
        return orderItemRepository.topProductsBySales().stream().limit(5).map(row -> {
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("productId", row[0]);
            point.put("name", row[1]);
            point.put("totalSold", row[2]);
            return point;
        }).toList();
    }

    public List<Map<String, Object>> getMonthlyRevenue() {
        LocalDateTime from = LocalDateTime.now().minusMonths(12);
        List<Object[]> raw = orderRepository.revenueByMonth(from);
        return raw.stream().map(row -> {
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("month", row[0]);
            point.put("year", row[1]);
            point.put("revenue", row[2]);
            return point;
        }).toList();
    }

    public List<Map<String, Object>> getProductCategoryDistribution() {
        return productRepository.countByCategory().stream().map(row -> {
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("category", row[0]);
            point.put("count", row[1]);
            return point;
        }).toList();
    }
}
