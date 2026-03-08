package com.rimventes.services;

import com.rimventes.dto.WalletDTO;
import com.rimventes.exception.ApiException;
import com.rimventes.models.Card;
import com.rimventes.models.User;
import com.rimventes.repositories.CardRepository;
import com.rimventes.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class WalletService {

    private final AuthService authService;
    private final UserRepository userRepository;
    private final CardRepository cardRepository;

    public WalletDTO getBalance() {
        User user = authService.getCurrentUser();
        return WalletDTO.builder()
                .balance(user.getWalletBalance() == null ? BigDecimal.ZERO : user.getWalletBalance())
                .build();
    }

    @Transactional
    public WalletDTO addFunds(WalletDTO.AddFundsRequest request) {
        User user = authService.getCurrentUser();

        // Vérifier carte appartient à l'utilisateur

Card card = cardRepository.findByIdAndUserId(request.getCardId(), user.getId())
        .orElseThrow(() -> new ApiException("Carte invalide ou non autorisée"));


        // Ici normalement : appel paiement (Stripe/Bank). Pour projet: simulation OK.
        BigDecimal amount = request.getAmount();
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
           throw new ApiException("Montant invalide");

        }

        user.addToWallet(amount);
        userRepository.save(user);

        return WalletDTO.builder().balance(user.getWalletBalance()).build();
    }
}
