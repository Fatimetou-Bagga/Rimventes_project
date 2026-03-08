package com.rimventes.services;

import com.rimventes.models.Category;
import com.rimventes.repositories.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final FileStorageService fileStorageService;

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Catégorie non trouvée"));
    }

    @Transactional
    public Category createCategory(String name, String description, MultipartFile image) {
        if (categoryRepository.existsByName(name)) {
            throw new RuntimeException("Cette catégorie existe déjà");
        }

        Category category = Category.builder()
                .name(name)
                .description(description)
                .build();

        // ✅ upload local
        if (image != null && !image.isEmpty()) {
            String imagePath = fileStorageService.store(image, "categories");
            category.setImage(imagePath); // ex: /uploads/categories/xxx.png
        }

        return categoryRepository.save(category);
    }

    @Transactional
    public Category updateCategory(Long id, String name, String description, MultipartFile image) {
        Category category = getCategoryById(id);

        if (name != null && !name.trim().isEmpty()) category.setName(name);
        if (description != null) category.setDescription(description);

        if (image != null && !image.isEmpty()) {
            // supprimer ancienne image locale
            fileStorageService.delete(category.getImage());

            String imagePath = fileStorageService.store(image, "categories");
            category.setImage(imagePath);
        }

        return categoryRepository.save(category);
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = getCategoryById(id);

        // supprimer image locale
        fileStorageService.delete(category.getImage());

        categoryRepository.delete(category);
    }
}
