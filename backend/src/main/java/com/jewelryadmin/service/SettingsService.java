package com.jewelryadmin.service;

import com.jewelryadmin.entity.*;
import com.jewelryadmin.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
@RequiredArgsConstructor
public class SettingsService {
    private final SystemSettingRepository settingRepository;
    private final UserRepository userRepository;

    private static final Set<String> ADMIN_ALLOWED_KEYS = Set.of(
            "notifications_email", "notifications_orders", "shop_email", "shop_phone"
    );

    public Map<String, String> getAll() {
        Map<String, String> result = new LinkedHashMap<>();
        settingRepository.findAll().forEach(s -> result.put(s.getSettingKey(), s.getSettingValue()));
        return result;
    }

    public void update(Map<String, String> updates, String userEmail, boolean isSuperAdmin) {
        User user = userRepository.findByEmail(userEmail).orElse(null);
        updates.forEach((key, value) -> {
            if (!isSuperAdmin && !ADMIN_ALLOWED_KEYS.contains(key)) {
                return;
            }
            SystemSetting setting = settingRepository.findBySettingKey(key)
                    .orElse(SystemSetting.builder().settingKey(key).build());
            setting.setSettingValue(value);
            setting.setUpdatedBy(user);
            settingRepository.save(setting);
        });
    }
}
