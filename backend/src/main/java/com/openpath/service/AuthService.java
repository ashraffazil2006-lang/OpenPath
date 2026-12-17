package com.openpath.service;

import com.openpath.dto.AuthResponse;
import com.openpath.dto.LoginRequest;
import com.openpath.dto.RegisterRequest;
import com.openpath.dto.RegisterResponse;
import com.openpath.dto.UserResponse;
import com.openpath.entity.User;
import com.openpath.enums.Role;
import com.openpath.exception.EmailAlreadyExistsException;
import com.openpath.repository.UserRepository;
import com.openpath.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

/**
 * Business logic for registration, login and reading the current profile.
 *
 * Controller -> Service -> Repository -> MySQL
 */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    /**
     * Creates a new LEARNER account.
     * The role is always set here on the server, never trusted from the request.
     */
    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());

        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException("An account with this email already exists.");
        }

        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(email);

        // Hash the password with BCrypt before saving. The plain password is never stored.
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.LEARNER);

        String preferredLanguage = request.preferredLanguage();
        if (preferredLanguage == null || preferredLanguage.isBlank()) {
            preferredLanguage = "English";
        }
        user.setPreferredLanguage(preferredLanguage.trim());

        User savedUser = userRepository.save(user);

        return new RegisterResponse(
                "Account created successfully. Please sign in.",
                toUserResponse(savedUser)
        );
    }

    /**
     * Verifies the email and password, then returns a signed JWT.
     */
    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.email());

        // AuthenticationManager calls CustomUserDetailsService and
        // BCryptPasswordEncoder.matches() to verify the password.
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password())
        );

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new UsernameNotFoundException("User account was not found."));

        String token = jwtService.generateToken(user);

        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), toUserResponse(user));
    }

    /**
     * Returns the profile of the user identified by the JWT.
     */
    public UserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(normalizeEmail(email))
                .orElseThrow(() -> new UsernameNotFoundException("User account was not found."));

        return toUserResponse(user);
    }

    private String normalizeEmail(String email) {
        // Emails are case-insensitive in practice, so we store them in lowercase.
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getPreferredLanguage(),
                user.getCreatedAt()
        );
    }
}
