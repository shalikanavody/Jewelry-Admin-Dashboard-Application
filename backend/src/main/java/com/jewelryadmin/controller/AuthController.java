package com.jewelryadmin.controller;

import com.jewelryadmin.dto.*;
import com.jewelryadmin.entity.User;
import com.jewelryadmin.repository.UserRepository;
import com.jewelryadmin.security.JwtUtils;
import com.jewelryadmin.service.AuditService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthenticationManager authManager;
    private final JwtUtils jwtUtils;
    private final UserRepository userRepository;
    private final AuditService auditService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest req) {
        Authentication auth = authManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));
        User user = userRepository.findByEmail(req.getEmail()).orElseThrow();
        String token = jwtUtils.generateToken(user.getEmail(), user.getRole().name());
        auditService.log(user.getEmail(), "USER_LOGIN", "User", user.getId(), "{\"method\":\"password\"}");
        return ResponseEntity.ok(ApiResponse.ok(
                new LoginResponse(token, "Bearer", user.getId(), user.getName(), user.getEmail(), user.getRole().name())
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout() {
        return ResponseEntity.ok(ApiResponse.ok("Logged out successfully", null));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<?>> me(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(ApiResponse.ok(
                new LoginResponse(null, null, user.getId(), user.getName(), user.getEmail(), user.getRole().name())
        ));
    }
}
