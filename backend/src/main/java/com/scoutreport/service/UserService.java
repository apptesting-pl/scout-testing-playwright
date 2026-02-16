package com.scoutreport.service;

import com.scoutreport.dto.request.CreateUserRequest;
import com.scoutreport.dto.response.UserResponse;
import com.scoutreport.entity.User;
import com.scoutreport.entity.enums.DeviceType;
import com.scoutreport.entity.enums.UserRole;
import com.scoutreport.exception.ResourceNotFoundException;
import com.scoutreport.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserResponse::from)
                .collect(Collectors.toList());
    }

    public List<UserResponse> getUsersByRole(String role) {
        return userRepository.findByRole(UserRole.valueOf(role.toUpperCase())).stream()
                .map(UserResponse::from)
                .collect(Collectors.toList());
    }

    public UserResponse getUserById(Long id) {
        return UserResponse.from(findUserOrThrow(id));
    }

    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already exists: " + request.getEmail());
        }

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .role(UserRole.valueOf(request.getRole().toUpperCase()))
                .region(request.getRegion())
                .phone(request.getPhone())
                .isActive(true)
                .build();

        if (request.getDeviceType() != null) {
            user.setDeviceType(DeviceType.valueOf(request.getDeviceType().toUpperCase()));
        }
        if (request.getSupervisorId() != null) {
            user.setSupervisor(userRepository.findById(request.getSupervisorId()).orElse(null));
        }

        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUser(Long id, CreateUserRequest request) {
        User user = findUserOrThrow(id);
        user.setFullName(request.getFullName());
        user.setRegion(request.getRegion());
        user.setPhone(request.getPhone());
        if (request.getDeviceType() != null) {
            user.setDeviceType(DeviceType.valueOf(request.getDeviceType().toUpperCase()));
        }
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }
        return UserResponse.from(userRepository.save(user));
    }

    private User findUserOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
    }
}
