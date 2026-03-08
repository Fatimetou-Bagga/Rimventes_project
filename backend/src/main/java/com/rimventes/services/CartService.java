package com.rimventes.services;

import com.rimventes.dto.CartDTO;
import com.rimventes.models.CartItem;
import com.rimventes.models.Product;
import com.rimventes.models.User;
import com.rimventes.repositories.CartItemRepository;
import com.rimventes.repositories.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final AuthService authService;

    public CartDTO.CartResponse getCart() {
        User user = authService.getCurrentUser();
        List<CartItem> cartItems = cartItemRepository.findByUserId(user.getId());

        List<CartDTO.CartItemResponse> itemResponses = cartItems.stream()
                .map(this::mapToCartItemResponse)
                .collect(Collectors.toList());

        BigDecimal total = cartItems.stream()
                .map(CartItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return CartDTO.CartResponse.builder()
                .items(itemResponses)
                .total(total)
                .build();
    }

    @Transactional
    public CartDTO.CartItemResponse addToCart(CartDTO.AddToCartRequest request) {
        User user = authService.getCurrentUser();
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Produit non trouvé"));

        // Vérifier le stock
        if (!product.hasStock(request.getQuantity())) {
            throw new RuntimeException("Stock insuffisant pour ce produit");
        }

        // Vérifier si le produit existe déjà dans le panier
        CartItem cartItem = cartItemRepository.findByUserIdAndProductId(user.getId(), product.getId())
                .orElse(null);

        if (cartItem != null) {
            // Mettre à jour la quantité
            int newQuantity = cartItem.getQuantity() + request.getQuantity();
            if (!product.hasStock(newQuantity)) {
                throw new RuntimeException("Stock insuffisant pour cette quantité");
            }
            cartItem.setQuantity(newQuantity);
        } else {
            // Créer un nouveau CartItem
            cartItem = CartItem.builder()
                    .user(user)
                    .product(product)
                    .quantity(request.getQuantity())
                    .build();
        }

        cartItem = cartItemRepository.save(cartItem);
        return mapToCartItemResponse(cartItem);
    }

    @Transactional
    public CartDTO.CartItemResponse updateCartItem(Long cartItemId, CartDTO.UpdateCartItemRequest request) {
        User user = authService.getCurrentUser();
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Article du panier non trouvé"));

        if (!cartItem.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Accès non autorisé");
        }

        // Vérifier le stock
        if (!cartItem.getProduct().hasStock(request.getQuantity())) {
            throw new RuntimeException("Stock insuffisant");
        }

        cartItem.setQuantity(request.getQuantity());
        cartItem = cartItemRepository.save(cartItem);

        return mapToCartItemResponse(cartItem);
    }

    @Transactional
    public void removeFromCart(Long cartItemId) {
        User user = authService.getCurrentUser();
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Article du panier non trouvé"));

        if (!cartItem.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Accès non autorisé");
        }

        cartItemRepository.delete(cartItem);
    }

    @Transactional
    public void clearCart() {
        User user = authService.getCurrentUser();
        cartItemRepository.deleteByUserId(user.getId());
    }

    private CartDTO.CartItemResponse mapToCartItemResponse(CartItem cartItem) {
        return CartDTO.CartItemResponse.builder()
                .id(cartItem.getId())
                .productId(cartItem.getProduct().getId())
                .productName(cartItem.getProduct().getName())
                .productPrice(cartItem.getProduct().getPrice())
                .productImage(cartItem.getProduct().getImage())
                .quantity(cartItem.getQuantity())
                .subtotal(cartItem.getSubtotal())
                .build();
    }
}
