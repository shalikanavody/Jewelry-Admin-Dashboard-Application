package com.jewelryadmin.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class MessageReplyRequest {
    @NotBlank
    private String replyBody;
}
