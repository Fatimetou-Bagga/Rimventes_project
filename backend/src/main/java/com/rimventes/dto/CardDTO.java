package com.rimventes.dto;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Pattern;

import com.rimventes.models.Card;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class CardDTO {
     @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AddCardRequest {
        @NotBlank
        @Pattern(regexp = "^[0-9]{16}$", message = "Numéro de carte invalide")
        private String cardNumber;

        @NotBlank
        private String cardHolderName;

        @NotBlank
        @Pattern(regexp = "^(0[1-9]|1[0-2])/[0-9]{2}$", message = "Format: MM/YY")
        private String expiryDate;

        @NotBlank
        @Pattern(regexp = "^[0-9]{3,4}$", message = "CVV invalide")
        private String cvv; // Ne sera pas stocké
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CardResponse {
        private Long id;
        private String cardNumber; // Masqué
        private String cardHolderName;
        private String expiryDate;
        private Card.CardType cardType;
    }
}

