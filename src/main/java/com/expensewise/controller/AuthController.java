package com.expensewise.controller;

import com.expensewise.dto.request.LoginRequest;
import com.expensewise.dto.request.RegisterRequest;
import com.expensewise.dto.response.LoginResponse;
import com.expensewise.dto.response.UserResponse;
import com.expensewise.entity.User;
import com.expensewise.mapper.UserMapper;
import com.expensewise.security.JwtTokenProvider;
import com.expensewise.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

/**
 * AuthController manages user access control endpoints like registration and login.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;

    /**
     * Constructor injection for required authentication beans.
     */
    public AuthController(UserService userService, 
                          AuthenticationManager authenticationManager, 
                          JwtTokenProvider tokenProvider) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
    }

    /**
     * Endpoint to register a new user.
     */
    @PostMapping("/register")
    public ResponseEntity<UserResponse> registerUser(@Valid @RequestBody RegisterRequest request) {
        User userEntity = UserMapper.toEntity(request);
        User savedUser = userService.registerUser(userEntity);
        UserResponse responseDto = UserMapper.toResponse(savedUser);
        return new ResponseEntity<>(responseDto, HttpStatus.CREATED);
    }

    /**
     * Endpoint to authenticate credentials and issue a JWT.
     * 
     * @param request The login credentials DTO (email and password).
     * @return The JWT token and basic user details in LoginResponse.
     */
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> authenticateUser(@Valid @RequestBody LoginRequest request) {
        // Verify user credentials (throws BadCredentialsException if invalid)
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        // Bind authentication context to thread
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // Generate JWT token
        String jwt = tokenProvider.generateToken(authentication);

        // Fetch user metadata to return in response
        User user = userService.getUserByEmail(request.getEmail());

        LoginResponse loginResponse = LoginResponse.builder()
                .token(jwt)
                .expiresIn(tokenProvider.getExpirationInMs())
                .name(user.getName())
                .email(user.getEmail())
                .build();

        return ResponseEntity.ok(loginResponse);
    }
}
