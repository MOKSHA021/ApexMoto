package com.apexmoto.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.util.UUID;

/**
 * Response DTO for user profile information.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponse implements Serializable {

    private UUID id;
    private String displayName;
    private String email;
    private String role;
    private String avatarUrl;
    private int garageCount;
    private String createdAt;
}
