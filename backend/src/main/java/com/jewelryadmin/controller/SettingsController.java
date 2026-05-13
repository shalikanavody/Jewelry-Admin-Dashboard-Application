package com.jewelryadmin.controller;

import com.jewelryadmin.dto.*;
import com.jewelryadmin.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingsController {
    private final SettingsService settingsService;
    private final UserService userService;

    @GetMapping
    public ResponseEntity<ApiResponse<?>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(settingsService.getAll()));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<?>> update(@RequestBody Map<String, String> updates,
                                                  @AuthenticationPrincipal UserDetails userDetails) {
        boolean isSuperAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_SUPER_ADMIN"));
        settingsService.update(updates, userDetails.getUsername(), isSuperAdmin);
        return ResponseEntity.ok(ApiResponse.ok("Settings updated", null));
    }

    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<?>> changePassword(@Valid @RequestBody ChangePasswordRequest req,
                                                          @AuthenticationPrincipal UserDetails userDetails) {
        userService.changePassword(userDetails.getUsername(), req);
        return ResponseEntity.ok(ApiResponse.ok("Password changed successfully", null));
    }
}
