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
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;
    private final AuditService auditService;

    @GetMapping
    public ResponseEntity<ApiResponse<?>> list(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(userService.findAll(search, page, size)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<?>> get(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(userService.findById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<?>> create(@Valid @RequestBody UserRequest req,
                                                  @AuthenticationPrincipal UserDetails user) {
        var created = userService.create(req);
        auditService.log(user.getUsername(), "USER_CREATE", "User", created.getId(), "{}");
        return ResponseEntity.ok(ApiResponse.ok("User created", created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<?>> update(@PathVariable Long id,
                                                  @Valid @RequestBody UserRequest req,
                                                  @AuthenticationPrincipal UserDetails user) {
        var updated = userService.update(id, req);
        auditService.log(user.getUsername(), "USER_UPDATE", "User", id, "{}");
        return ResponseEntity.ok(ApiResponse.ok("User updated", updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<?>> delete(@PathVariable Long id,
                                                  @AuthenticationPrincipal UserDetails user) {
        userService.delete(id);
        auditService.log(user.getUsername(), "USER_DELETE", "User", id, "{}");
        return ResponseEntity.ok(ApiResponse.ok("User deactivated", null));
    }
}
