package com.jewelryadmin.config;

import com.jewelryadmin.entity.User;
import com.jewelryadmin.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        ensureUser("Alexandra Thornton", "superadmin@jewelryadmin.com", "Admin@123", User.Role.SUPER_ADMIN);
        ensureUser("Marcus Webb",        "admin@jewelryadmin.com",      "Admin@123", User.Role.ADMIN);
    }

    private void ensureUser(String name, String email, String rawPassword, User.Role role) {
        userRepository.findByEmail(email).ifPresentOrElse(
            user -> {
                if (!passwordEncoder.matches(rawPassword, user.getPasswordHash())) {
                    user.setPasswordHash(passwordEncoder.encode(rawPassword));
                    userRepository.save(user);
                    log.info("Fixed password hash for {}", email);
                }
            },
            () -> {
                User user = new User();
                user.setName(name);
                user.setEmail(email);
                user.setPasswordHash(passwordEncoder.encode(rawPassword));
                user.setRole(role);
                user.setActive(true);
                userRepository.save(user);
                log.info("Created default user {}", email);
            }
        );
    }
}
