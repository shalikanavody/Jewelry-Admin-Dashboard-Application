package com.jewelryadmin.service;

import com.jewelryadmin.dto.MessageReplyRequest;
import com.jewelryadmin.entity.Message;
import com.jewelryadmin.exception.ResourceNotFoundException;
import com.jewelryadmin.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class MessageService {
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    public Page<Message> findAll(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return messageRepository.findAll(pageable);
    }

    public Message findById(Long id) {
        Message message = messageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found: " + id));
        if (!message.isRead()) {
            message.setRead(true);
            messageRepository.save(message);
        }
        return message;
    }

    public Message reply(Long id, MessageReplyRequest req, String userEmail) {
        Message message = findById(id);
        message.setReplyBody(req.getReplyBody());
        message.setRepliedBy(userRepository.findByEmail(userEmail).orElse(null));
        message.setRepliedAt(LocalDateTime.now());
        return messageRepository.save(message);
    }
}
