package com.personalcrm.group;

import java.time.LocalDateTime;

public record GroupResponse(
        Long id,
        long version,
        String name,
        String description,
        String colorHex,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    public static GroupResponse from(ContactGroup group) {
        return new GroupResponse(
                group.getId(),
                group.getVersion(),
                group.getName(),
                group.getDescription(),
                group.getColorHex(),
                group.getCreatedAt(),
                group.getUpdatedAt()
        );
    }
}
