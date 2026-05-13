package com.jewelryadmin.service;

import com.jewelryadmin.entity.Order;
import com.jewelryadmin.exception.ResourceNotFoundException;
import com.jewelryadmin.repository.OrderRepository;
import com.itextpdf.kernel.pdf.*;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class OrderService {
    private final OrderRepository orderRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public Page<Order> findAll(String status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (status != null && !status.isBlank()) {
            return orderRepository.findByStatus(
                    Order.OrderStatus.valueOf(status.toUpperCase()), pageable);
        }
        return orderRepository.findAll(pageable);
    }

    public Order findById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
    }

    public Order updateStatus(Long id, String status) {
        Order order = findById(id);
        order.setStatus(Order.OrderStatus.valueOf(status.toUpperCase()));
        Order saved = orderRepository.save(order);
        messagingTemplate.convertAndSend("/topic/orders",
                Map.of("orderId", id, "status", status, "updatedAt", LocalDateTime.now().toString()));
        return saved;
    }

    public byte[] generateInvoicePdf(Long id) {
        Order order = findById(id);
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (PdfWriter writer = new PdfWriter(baos);
             PdfDocument pdf = new PdfDocument(writer);
             Document doc = new Document(pdf)) {
            doc.add(new Paragraph("JAYALATH JEWELRY").setBold().setFontSize(20));
            doc.add(new Paragraph("Invoice #" + order.getId()));
            doc.add(new Paragraph("Customer: " + order.getCustomer().getName()));
            doc.add(new Paragraph("Date: " + order.getCreatedAt().toString()));
            doc.add(new Paragraph("Status: " + order.getStatus()));
            doc.add(new Paragraph("\nItems:"));
            if (order.getItems() != null) {
                for (var item : order.getItems()) {
                    doc.add(new Paragraph("  " + item.getProduct().getName()
                            + " x" + item.getQuantity()
                            + " @ $" + item.getUnitPrice()));
                }
            }
            doc.add(new Paragraph("\nTotal: $" + order.getTotalAmount()).setBold());
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF", e);
        }
        return baos.toByteArray();
    }
}
