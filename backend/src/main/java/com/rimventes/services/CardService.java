package com.rimventes.services;

import com.rimventes.dto.CardDTO;
import com.rimventes.dto.CartDTO;
import com.rimventes.models.Card;
import com.rimventes.models.User;
import com.rimventes.repositories.CardRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CardService {

    private final CardRepository cardRepository;
    private final AuthService authService;

    public List<CardDTO.CardResponse> getUserCards() {
        User user = authService.getCurrentUser();
        List<Card> cards = cardRepository.findByUserId(user.getId());
        
        return cards.stream()
                .map(this::mapToCardResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public CardDTO.CardResponse addCard(CardDTO.AddCardRequest request) {
        User user = authService.getCurrentUser();

        // Masquer le numéro de carte
        String maskedNumber = Card.maskCardNumber(request.getCardNumber());
        
        // Détecter le type de carte
        Card.CardType cardType = Card.detectCardType(request.getCardNumber());

        Card card = Card.builder()
                .user(user)
                .cardNumber(maskedNumber)
                .cardHolderName(request.getCardHolderName())
                .expiryDate(request.getExpiryDate())
                .cardType(cardType)
                .build();

        card = cardRepository.save(card);
        return mapToCardResponse(card);
    }

    @Transactional
    public void deleteCard(Long cardId) {
        User user = authService.getCurrentUser();
        Card card = cardRepository.findByIdAndUserId(cardId, user.getId())
                .orElseThrow(() -> new RuntimeException("Carte non trouvée"));

        cardRepository.delete(card);
    }

    private CardDTO.CardResponse mapToCardResponse(Card card) {
        return CardDTO.CardResponse.builder()
                .id(card.getId())
                .cardNumber(card.getCardNumber())
                .cardHolderName(card.getCardHolderName())
                .expiryDate(card.getExpiryDate())
                .cardType(card.getCardType())
                .build();
    }
}
