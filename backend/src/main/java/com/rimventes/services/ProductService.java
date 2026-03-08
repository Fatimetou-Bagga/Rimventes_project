package com.rimventes.services;

import com.rimventes.models.Category;
import com.rimventes.models.Product;
import com.rimventes.repositories.CartItemRepository;
import com.rimventes.repositories.CategoryRepository;
import com.rimventes.repositories.OrderItemRepository;
import com.rimventes.repositories.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.math.BigDecimal;
import java.util.List;
@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final FileStorageService fileStorageService; 
    private final CartItemRepository cartItemRepository;
    private final OrderItemRepository orderItemRepository;

    public List<Product> getAllProducts() { return productRepository.findAll(); }

    public List<Product> getProductsInStock() { return productRepository.findAllInStock(); }

    public List<Product> getProductsByCategory(Long categoryId) {
        return productRepository.findByCategoryId(categoryId);
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Produit non trouvé avec l'ID: " + id));
    }

    @Transactional
    public Product createProduct(String name, String description, BigDecimal price,
                                 Integer stock, Long categoryId, MultipartFile image) {

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Catégorie non trouvée"));

        Product product = Product.builder()
                .name(name)
                .description(description)
                .price(price)
                .stock(stock)
                .category(category)
                .build();

        if (image != null && !image.isEmpty()) {
            String imageUrl = fileStorageService.store(image, "products");
            product.setImage(imageUrl);
        }

        return productRepository.save(product);
    }

    @Transactional
    public Product updateProduct(Long id, String name, String description, BigDecimal price,
                                 Integer stock, Long categoryId, MultipartFile image) {

        Product product = getProductById(id);

        if (name != null) product.setName(name);
        if (description != null) product.setDescription(description);
        if (price != null) product.setPrice(price);
        if (stock != null) product.setStock(stock);

        if (categoryId != null) {
            Category category = categoryRepository.findById(categoryId)
                    .orElseThrow(() -> new RuntimeException("Catégorie non trouvée"));
            product.setCategory(category);
        }

        if (image != null && !image.isEmpty()) {
            if (product.getImage() != null) {
                fileStorageService.delete(product.getImage());
            }
            String imageUrl = fileStorageService.store(image, "products");
            product.setImage(imageUrl);
        }

        return productRepository.save(product);
    }

   @Transactional
public void deleteProduct(Long id) {
    Product product = getProductById(id);

    // 1) Si produit est dans une commande -> on bloque
    if (orderItemRepository.existsByProductId(id)) {
        throw new IllegalStateException("Impossible de supprimer: produit déjà présent dans des commandes.");
    }

    // 2) S’il est dans des paniers -> soit on supprime ces lignes, soit on bloque
    cartItemRepository.deleteByProductId(id); // ✅ retire le produit de tous les paniers

    // 3) Image: jamais casser
    if (product.getImage() != null && !product.getImage().trim().isEmpty()) {
        fileStorageService.delete(product.getImage());
    }

    // 4) Delete produit
    productRepository.delete(product);
    productRepository.flush(); // force l'erreur ici si FK restante
}
    public List<Product> searchProducts(String keyword) {
        return productRepository.findByNameContainingIgnoreCase(keyword);
    }
}
