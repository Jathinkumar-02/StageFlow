package com.stageflow.userservice.service;

import com.stageflow.userservice.entity.Role;
import com.stageflow.userservice.entity.User;
import com.stageflow.userservice.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setName("Test User");
        testUser.setEmail("test@example.com");
        testUser.setPassword("plainPassword");
    }

    @Test
    void createUser_DefaultsToRoleUser_WhenNoRoleSpecified() {
        // Arrange
        testUser.setRole(null);
        when(userRepository.existsByEmail("test@example.com")).thenReturn(false);
        when(passwordEncoder.encode("plainPassword")).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        User created = userService.createUser(testUser);

        // Assert
        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User savedUser = captor.getValue();

        assertEquals(Role.USER, savedUser.getRole());
        assertEquals("encodedPassword", savedUser.getPassword());
        assertEquals(Role.USER, created.getRole());
    }

    @Test
    void createUser_PreservesRoleAdmin_WhenExplicitlySpecified() {
        // Arrange
        testUser.setRole(Role.ADMIN);
        when(userRepository.existsByEmail("test@example.com")).thenReturn(false);
        when(passwordEncoder.encode("plainPassword")).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        User created = userService.createUser(testUser);

        // Assert
        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User savedUser = captor.getValue();

        assertEquals(Role.ADMIN, savedUser.getRole());
        assertEquals(Role.ADMIN, created.getRole());
    }

    @Test
    void createUser_ThrowsException_WhenEmailAlreadyExists() {
        when(userRepository.existsByEmail("test@example.com")).thenReturn(true);

        RuntimeException ex = assertThrows(RuntimeException.class, () -> userService.createUser(testUser));
        assertEquals("Email already registered", ex.getMessage());
        verify(userRepository, never()).save(any());
    }
}
