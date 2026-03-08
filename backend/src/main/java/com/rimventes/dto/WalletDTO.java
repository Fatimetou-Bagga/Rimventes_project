package com.rimventes.dto;

import java.math.BigDecimal;

import javax.validation.constraints.DecimalMin;
import javax.validation.constraints.NotNull;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WalletDTO {
    private BigDecimal balance;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AddFundsRequest {
        @NotNull
        @DecimalMin(value = "0.01", message = "Le montant doit être supérieur à 0")
        private BigDecimal amount;

        @NotNull
        private Long cardId; // Carte utilisée pour l'ajout
    }
}


