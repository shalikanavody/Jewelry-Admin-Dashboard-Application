package com.jewelryadmin.repository;

import com.jewelryadmin.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;


public interface OrderRepository extends JpaRepository<Order, Long> {
    Page<Order> findByStatus(Order.OrderStatus status, Pageable pageable);

    @Query("SELECT o.status, COUNT(o) FROM Order o GROUP BY o.status")
    List<Object[]> countByStatus();

    @Query("SELECT DATE(o.createdAt), SUM(o.totalAmount) FROM Order o " +
           "WHERE o.createdAt >= :from AND o.status != 'CANCELLED' " +
           "GROUP BY DATE(o.createdAt) ORDER BY DATE(o.createdAt)")
    List<Object[]> revenueByDay(@Param("from") LocalDateTime from);

    @Query("SELECT MONTH(o.createdAt), YEAR(o.createdAt), SUM(o.totalAmount) FROM Order o " +
           "WHERE o.createdAt >= :from AND o.status != 'CANCELLED' " +
           "GROUP BY YEAR(o.createdAt), MONTH(o.createdAt) ORDER BY YEAR(o.createdAt), MONTH(o.createdAt)")
    List<Object[]> revenueByMonth(@Param("from") LocalDateTime from);

    @Query("SELECT SUM(o.totalAmount) FROM Order o WHERE o.status != 'CANCELLED'")
    java.math.BigDecimal totalRevenue();
}
