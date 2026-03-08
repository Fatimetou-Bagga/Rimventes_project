package com.rimventes.controllers;

import com.rimventes.dto.WalletDTO;
import com.rimventes.services.WalletService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/wallet")
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;

    @GetMapping("/balance")
    public ResponseEntity<WalletDTO> getBalance() {
        return ResponseEntity.ok(walletService.getBalance());
    }

    @PostMapping("/add-funds")
    public ResponseEntity<WalletDTO> addFunds(@Valid @RequestBody WalletDTO.AddFundsRequest request) {
        return ResponseEntity.ok(walletService.addFunds(request));
    }
}
