package com.apexmoto.controller;

import com.apexmoto.dto.UserResponse;
import com.apexmoto.entity.User;
import com.apexmoto.repository.GarageItemRepository;
import com.apexmoto.security.CustomUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * User REST Controller — authenticated endpoints for user profile.
 *
 * Endpoints:
 *   GET /api/v1/users/me — Get current user's profile
 */
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final CustomUserDetailsService userDetailsService;
    private final GarageItemRepository garageItemRepo;

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(Authentication auth) {
        User user = userDetailsService.loadUserEntityByEmail(auth.getName());

        int garageCount = garageItemRepo
                .findByUserIdOrderByCreatedAtDesc(user.getId()).size();

        UserResponse response = UserResponse.builder()
                .id(user.getId())
                .displayName(user.getDisplayName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .avatarUrl(user.getAvatarUrl())
                .garageCount(garageCount)
                .createdAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null)
                .build();

        return ResponseEntity.ok(response);
    }
}
