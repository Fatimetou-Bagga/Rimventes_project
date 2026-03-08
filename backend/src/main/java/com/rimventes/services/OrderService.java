package com.rimventes.services;

import com.rimventes.dto.OrderDTO;
import com.rimventes.models.*;
import com.rimventes.repositories.CartItemRepository;
import com.rimventes.repositories.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final AuthService authService;
    private final PdfInvoiceService pdfInvoiceService;
    

    @Transactional
public OrderDTO.OrderResponse createOrder(OrderDTO.CreateOrderRequest request) {

    if (request == null || request.getPaymentMethod() == null) {
        throw new RuntimeException("paymentMethod est obligatoire");
    }

    User user = authService.getCurrentUser();
    if (user == null) {
        throw new RuntimeException("Utilisateur non authentifié");
    }

    List<CartItem> cartItems = cartItemRepository.findByUserId(user.getId());
 
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Le panier est vide");
        }

        // Calculer le montant total
        BigDecimal totalAmount = cartItems.stream()
                .map(CartItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Vérifier le mode de paiement
        if (request.getPaymentMethod() == Order.PaymentMethod.WALLET) {
            // Vérifier le solde du wallet
            if (!user.hassufficientBalance(totalAmount)) {
                throw new RuntimeException("Solde insuffisant dans le portefeuille. Solde actuel: " 
                        + user.getWalletBalance() + ", Montant requis: " + totalAmount);
            }
            // Déduire du wallet
            user.deductFromWallet(totalAmount);
        }

        // Créer la commande
        Order order = Order.builder()
                .user(user)
                .totalAmount(totalAmount)
                .status(Order.OrderStatus.PENDING)
                .paymentMethod(request.getPaymentMethod())
                .build();

        // Ajouter les articles de la commande
        for (CartItem cartItem : cartItems) {
            Product product = cartItem.getProduct();

    if (product == null) {
        throw new RuntimeException("Produit introuvable pour cartItem id=" + cartItem.getId());
    }

            // Vérifier le stock
            if (!product.hasStock(cartItem.getQuantity())) {
                throw new RuntimeException("Stock insuffisant pour: " + product.getName());
            }

            // Diminuer le stock
            product.decreaseStock(cartItem.getQuantity());

            OrderItem orderItem = OrderItem.builder()
                    .product(product)
                    .quantity(cartItem.getQuantity())
                    .price(product.getPrice())
                    .build();

            order.addOrderItem(orderItem);
        }

        order = orderRepository.save(order);

        // Vider le panier
        cartItemRepository.deleteByUserId(user.getId());

        
        return mapToOrderResponse(order);
    }

    public List<OrderDTO.OrderResponse> getUserOrders() {
        User user = authService.getCurrentUser();
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        return orders.stream()
                .map(this::mapToOrderResponse)
                .collect(Collectors.toList());
    }

    public OrderDTO.OrderResponse getOrderById(Long id) {
        User user = authService.getCurrentUser();
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Commande non trouvée"));

        // Vérifier que la commande appartient à l'utilisateur (sauf admin)
        if (!order.getUser().getId().equals(user.getId()) && user.getRole() != User.UserRole.ADMIN) {
            throw new RuntimeException("Accès non autorisé");
        }

        return mapToOrderResponse(order);
    }

    public List<OrderDTO.OrderResponse> getAllOrders() {
        // Admin uniquement
        List<Order> orders = orderRepository.findAll();
        return orders.stream()
                .map(this::mapToOrderResponse)
                .collect(Collectors.toList());
    }

 @Transactional(readOnly = true)
    public byte[] generateInvoicePdf(Long orderId) {
        User current = authService.getCurrentUser();

        Order order = orderRepository.findByIdWithDetails(orderId)
                .orElseThrow(() -> new RuntimeException("Commande non trouvée"));

        // Vérifier droits (propriétaire ou admin)
        if (!order.getUser().getId().equals(current.getId()) && current.getRole() != User.UserRole.ADMIN) {
            throw new RuntimeException("Accès non autorisé");
        }

        return pdfInvoiceService.generateInvoicePdf(order);
    }

    
    @Transactional
    public OrderDTO.OrderResponse updateOrderStatus(Long id, OrderDTO.UpdateOrderStatusRequest request) {
        // Admin uniquement
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Commande non trouvée"));

        order.setStatus(request.getStatus());
        order = orderRepository.save(order);

       

        return mapToOrderResponse(order);
    }

    private OrderDTO.OrderResponse mapToOrderResponse(Order order) {
        List<OrderDTO.OrderItemResponse> items = order.getOrderItems().stream()
                .map(item -> OrderDTO.OrderItemResponse.builder()
                        .id(item.getId())
                        .productId(item.getProduct().getId())
                        .productName(item.getProduct().getName())
                        .quantity(item.getQuantity())
                        .price(item.getPrice())
                        .subtotal(item.getSubtotal())
                        .build())
                .collect(Collectors.toList());

        return OrderDTO.OrderResponse.builder()
                .id(order.getId())
                .userId(order.getUser().getId())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .paymentMethod(order.getPaymentMethod())
                .createdAt(order.getCreatedAt())
                .items(items)
                .build();
    }
}
