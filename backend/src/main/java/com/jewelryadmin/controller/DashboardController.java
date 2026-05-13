package com.jewelryadmin.controller;

import com.jewelryadmin.dto.ApiResponse;
import com.jewelryadmin.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<?>> stats() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getStats()));
    }

    @GetMapping("/recent-activity")
    public ResponseEntity<ApiResponse<?>> recentActivity() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getRecentActivity()));
    }

    @GetMapping("/revenue-chart")
    public ResponseEntity<ApiResponse<?>> revenueChart(@RequestParam(defaultValue = "7") int days) {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getRevenueChart(days)));
    }

    @GetMapping("/order-status-chart")
    public ResponseEntity<ApiResponse<?>> orderStatusChart() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getOrderStatusChart()));
    }

    @GetMapping("/top-products")
    public ResponseEntity<ApiResponse<?>> topProducts() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getTopProducts()));
    }

    @GetMapping("/monthly-revenue")
    public ResponseEntity<ApiResponse<?>> monthlyRevenue() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getMonthlyRevenue()));
    }

    @GetMapping("/category-distribution")
    public ResponseEntity<ApiResponse<?>> categoryDistribution() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getProductCategoryDistribution()));
    }
}
