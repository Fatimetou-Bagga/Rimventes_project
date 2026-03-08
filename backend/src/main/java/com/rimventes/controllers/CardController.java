package com.rimventes.controllers;

import com.rimventes.dto.CardDTO;
import com.rimventes.services.CardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/cards")
@RequiredArgsConstructor
public class CardController {

    private final CardService cardService;

    @GetMapping
    public ResponseEntity<List<CardDTO.CardResponse>> getUserCards() {
        return ResponseEntity.ok(cardService.getUserCards());
    }

    @PostMapping
    public ResponseEntity<CardDTO.CardResponse> addCard(@Valid @RequestBody CardDTO.AddCardRequest request) {
        return ResponseEntity.ok(cardService.addCard(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCard(@PathVariable Long id) {
        cardService.deleteCard(id);
        return ResponseEntity.noContent().build();
    }
}
