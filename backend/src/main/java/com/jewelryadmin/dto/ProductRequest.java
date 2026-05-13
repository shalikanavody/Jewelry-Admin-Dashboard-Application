package com.jewelryadmin.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProductRequest {
    @NotBlank @Size(max = 200)
    private String name;

    @NotBlank @Size(max = 80)
    private String category;

    private String description;

    @NotNull @DecimalMin("0.01")
    private BigDecimal price;

    @NotNull @Min(0)
    private Integer stockQuantity;

    private String imageUrl;
    private boolean active = true;
}
