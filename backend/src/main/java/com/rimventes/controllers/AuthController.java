package com.rimventes.controllers;

import com.rimventes.dto.AuthDTO;
import com.rimventes.models.User;
import com.rimventes.repositories.UserRepository;
import com.rimventes.services.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import javax.validation.Valid;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
private final UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<AuthDTO.AuthResponse> register(@Valid @RequestBody AuthDTO.RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthDTO.AuthResponse> login(@Valid @RequestBody AuthDTO.LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser() {
        User user = authService.getCurrentUser();
        
        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("email", user.getEmail());
        response.put("firstName", user.getFirstName());
        response.put("lastName", user.getLastName());
        response.put("address", user.getAddress());
        response.put("phone", user.getPhone());
        response.put("role", user.getRole());
        response.put("walletBalance", user.getWalletBalance());
        
        return ResponseEntity.ok(response);
    }

   @PutMapping("/profile")
public ResponseEntity<User> updateProfile(@RequestBody Map<String, String> updates) {
    return ResponseEntity.ok(authService.updateProfile(updates));
}


    @GetMapping("/wallet/balance")
    public ResponseEntity<Map<String, BigDecimal>> getWalletBalance() {
        User user = authService.getCurrentUser();
        
        Map<String, BigDecimal> response = new HashMap<>();
        response.put("balance", user.getWalletBalance());
        
        return ResponseEntity.ok(response);
    }
}
