package com.scoutreport.dto.response;

import com.scoutreport.entity.User;
import lombok.Data;

@Data
public class UserResponse {
    private Long id;
    private String email;
    private String fullName;
    private String role;
    private String deviceType;
    private String region;
    private Long supervisorId;
    private String phone;
    private Boolean isActive;

    public static UserResponse from(User user) {
        UserResponse dto = new UserResponse();
        dto.setId(user.getId());
        dto.setEmail(user.getEmail());
        dto.setFullName(user.getFullName());
        dto.setRole(user.getRole().name());
        dto.setDeviceType(user.getDeviceType() != null ? user.getDeviceType().name() : null);
        dto.setRegion(user.getRegion());
        dto.setSupervisorId(user.getSupervisor() != null ? user.getSupervisor().getId() : null);
        dto.setPhone(user.getPhone());
        dto.setIsActive(user.getIsActive());
        return dto;
    }
}
