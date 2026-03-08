package com.rimventes.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.*;
import javax.persistence.*;
import javax.validation.constraints.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "cards")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    @NotBlank
    @Column(name = "card_number", nullable = false)
    private String cardNumber; // Stocké masqué (ex: **** **** **** 1234)

    @NotBlank
    @Column(name = "card_holder_name", nullable = false)
    private String cardHolderName;

    @NotBlank
    @Pattern(regexp = "^(0[1-9]|1[0-2])/[0-9]{2}$", message = "Format: MM/YY")
    @Column(name = "expiry_date", nullable = false)
    private String expiryDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "card_type")
    private CardType cardType;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public enum CardType {
        VISA,
        MASTERCARD,
        AMERICAN_EXPRESS
    }

    // Méthode pour masquer le numéro de carte
    public static String maskCardNumber(String cardNumber) {
        if (cardNumber == null || cardNumber.length() < 4) {
            return cardNumber;
        }
        String cleanNumber = cardNumber.replaceAll("\\s", "");
        String lastFour = cleanNumber.substring(cleanNumber.length() - 4);
        return "**** **** **** " + lastFour;
    }

    // Méthode pour déterminer le type de carte
    public static CardType detectCardType(String cardNumber) {
        String cleanNumber = cardNumber.replaceAll("\\s", "");
        if (cleanNumber.startsWith("4")) {
            return CardType.VISA;
        } else if (cleanNumber.startsWith("5")) {
            return CardType.MASTERCARD;
        } else if (cleanNumber.startsWith("3")) {
            return CardType.AMERICAN_EXPRESS;
        }
        return null;
    }
}
