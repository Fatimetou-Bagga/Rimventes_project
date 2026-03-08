package com.rimventes.services;

import com.rimventes.dto.AuthDTO;
import com.rimventes.models.User;
import com.rimventes.repositories.UserRepository;
import com.rimventes.security.JwtTokenProvider;
import com.rimventes.security.UserPrincipal;
import lombok.RequiredArgsConstructor;

import java.util.HashMap;
import java.util.Map;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    

    @Transactional
    public AuthDTO.AuthResponse register(AuthDTO.RegisterRequest request) {
        // Vérifier si l'email existe déjà
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Cet email est déjà utilisé");
        }

        // Créer le nouvel utilisateur
        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .address(request.getAddress())
                .phone(request.getPhone())
                .role(User.UserRole.CLIENT)
                .build();

        user = userRepository.save(user);

        // Générer le token JWT
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        String token = tokenProvider.generateToken(authentication);

       

        return AuthDTO.AuthResponse.builder()
                .token(token)
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .build();
    }

    public AuthDTO.AuthResponse login(AuthDTO.LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = tokenProvider.generateToken(authentication);

        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        return AuthDTO.AuthResponse.builder()
                .token(token)
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .build();
    }

   public User getCurrentUser() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

    if (authentication == null || !authentication.isAuthenticated()) {
        throw new RuntimeException("Utilisateur non authentifié");
    }

    Object principal = authentication.getPrincipal();

    if (principal == null || principal.equals("anonymousUser")) {
        throw new RuntimeException("Utilisateur non authentifié");
    }

    // Si ton JWT met UserPrincipal
    if (principal instanceof UserPrincipal) {
        Long id = ((UserPrincipal) principal).getId();
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }

    // Fallback via email
    String email = authentication.getName();
    return userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
}
@Transactional
public User updateProfile(Map<String, String> updates) {
    User user = getCurrentUser();

    if (updates.containsKey("firstName")) user.setFirstName(updates.get("firstName"));
    if (updates.containsKey("lastName")) user.setLastName(updates.get("lastName"));
    if (updates.containsKey("address")) user.setAddress(updates.get("address"));
    if (updates.containsKey("phone")) user.setPhone(updates.get("phone"));
Map<String, String> response = new HashMap<>();
        response.put("message", "Profil mis à jour avec succès");
    return userRepository.save(user);
}


}
