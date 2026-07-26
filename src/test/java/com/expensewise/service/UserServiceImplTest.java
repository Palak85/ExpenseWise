package com.expensewise.service;

import com.expensewise.entity.User;
import com.expensewise.exception.UserAlreadyExistsException;
import com.expensewise.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserServiceImpl userService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void registerUser_Success() {
        // Arrange
        User rawUser = User.builder()
                .name("Alex Smith")
                .email("alex@example.com")
                .password("plainTextPassword")
                .build();

        User savedUser = User.builder()
                .id(1L)
                .name("Alex Smith")
                .email("alex@example.com")
                .password("hashedPassword")
                .build();

        when(userRepository.existsByEmail(rawUser.getEmail())).thenReturn(false);
        when(passwordEncoder.encode(rawUser.getPassword())).thenReturn("hashedPassword");
        when(userRepository.save(any(User.class))).thenReturn(savedUser);

        // Act
        User result = userService.registerUser(rawUser);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("hashedPassword", result.getPassword());
        verify(userRepository, times(1)).existsByEmail(rawUser.getEmail());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void registerUser_AlreadyExists_ThrowsException() {
        // Arrange
        User rawUser = User.builder()
                .name("Alex Smith")
                .email("alex@example.com")
                .password("password123")
                .build();

        when(userRepository.existsByEmail(rawUser.getEmail())).thenReturn(true);

        // Act & Assert
        assertThrows(UserAlreadyExistsException.class, () -> {
            userService.registerUser(rawUser);
        });

        verify(userRepository, times(1)).existsByEmail(rawUser.getEmail());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void getUserByEmail_Success() {
        // Arrange
        User mockUser = User.builder()
                .id(1L)
                .email("alex@example.com")
                .name("Alex")
                .build();

        when(userRepository.findByEmail("alex@example.com")).thenReturn(Optional.of(mockUser));

        // Act
        User result = userService.getUserByEmail("alex@example.com");

        // Assert
        assertNotNull(result);
        assertEquals("alex@example.com", result.getEmail());
        verify(userRepository, times(1)).findByEmail("alex@example.com");
    }

    @Test
    void getUserByEmail_NotFound_ThrowsException() {
        // Arrange
        when(userRepository.findByEmail("missing@example.com")).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(RuntimeException.class, () -> {
            userService.getUserByEmail("missing@example.com");
        });

        verify(userRepository, times(1)).findByEmail("missing@example.com");
    }
}
