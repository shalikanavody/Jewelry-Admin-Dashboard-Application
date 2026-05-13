package com.jewelryadmin.controller;

import com.jewelryadmin.dto.*;
import com.jewelryadmin.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {
    private final ProductService productService;
    private final AuditService auditService;

    @GetMapping
    public ResponseEntity<ApiResponse<?>> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String dir) {
        return ResponseEntity.ok(ApiResponse.ok(productService.findAll(category, search, page, size, sortBy, dir)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<?>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(productService.findById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<?>> create(@Valid @RequestBody ProductRequest req,
                                                  @AuthenticationPrincipal UserDetails user) {
        var product = productService.create(req);
        auditService.log(user.getUsername(), "PRODUCT_CREATE", "Product", product.getId(),
                "{\"name\":\"" + product.getName() + "\"}");
        return ResponseEntity.ok(ApiResponse.ok("Product created", product));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<?>> update(@PathVariable Long id,
                                                  @Valid @RequestBody ProductRequest req,
                                                  @AuthenticationPrincipal UserDetails user) {
        var product = productService.update(id, req);
        auditService.log(user.getUsername(), "PRODUCT_UPDATE", "Product", id, "{}");
        return ResponseEntity.ok(ApiResponse.ok("Product updated", product));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<?>> delete(@PathVariable Long id,
                                                  @AuthenticationPrincipal UserDetails user) {
        productService.delete(id);
        auditService.log(user.getUsername(), "PRODUCT_DELETE", "Product", id, "{}");
        return ResponseEntity.ok(ApiResponse.ok("Product deleted", null));
    }
}
