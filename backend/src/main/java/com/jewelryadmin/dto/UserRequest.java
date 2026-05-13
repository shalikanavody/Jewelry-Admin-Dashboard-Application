package com.jewelryadmin.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UserRequest {
    @NotBlank @Size(max = 100)
    private String name;

    @Email @NotBlank
    private String email;

    @Size(min = 8, max = 100)
    @Pattern(regexp = "^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*]).{8,}$",
             message = "Password must have 1 uppercase, 1 number, 1 special character")
    private String password;

    private String role;
    private boolean active = true;
}
