package com.rimventes.services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

@Service
public class FileStorageService {

    // dossier racine des uploads (modifiable via application.properties)
    private final Path uploadRoot;

    public FileStorageService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadRoot);
        } catch (IOException e) {
            throw new RuntimeException("Impossible de créer le dossier uploads", e);
        }
    }

    /** Sauvegarde un fichier dans uploads/{folder}/ et retourne l'URL publique */
    public String store(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) return null;

        String original = StringUtils.cleanPath(file.getOriginalFilename() == null ? "file" : file.getOriginalFilename());
        String ext = "";

        int dot = original.lastIndexOf('.');
        if (dot >= 0) ext = original.substring(dot); // .png, .jpg...

        String filename = UUID.randomUUID() + ext;

        Path targetDir = uploadRoot.resolve(folder).normalize();
        try {
            Files.createDirectories(targetDir);

            Path targetFile = targetDir.resolve(filename).normalize();
            // sécurité : éviter path traversal
            if (!targetFile.startsWith(targetDir)) {
                throw new RuntimeException("Nom de fichier invalide");
            }

            Files.copy(file.getInputStream(), targetFile, StandardCopyOption.REPLACE_EXISTING);

            // URL que Angular va utiliser
            return "/uploads/" + folder + "/" + filename;


        } catch (IOException e) {
            throw new RuntimeException("Erreur sauvegarde fichier", e);
        }
    }

    /** Supprime un fichier à partir de son URL /uploads/... */
  public void delete(String fileUrl) {
    if (fileUrl == null || fileUrl.trim().isEmpty()) return;

    String pathOnly = fileUrl.trim();

    // URL complète -> garder seulement le path
    if (pathOnly.startsWith("http://") || pathOnly.startsWith("https://")) {
        try {
            pathOnly = java.net.URI.create(pathOnly).getPath(); // ex: /uploads/products/x.jpg
        } catch (Exception e) {
            return;
        }
    }

    // enlève le premier "/"
    if (pathOnly.startsWith("/")) pathOnly = pathOnly.substring(1); // uploads/products/x.jpg

    // accepte uploads/... ou upload/...
    if (!pathOnly.startsWith("uploads/")) {
        // au cas où tu as stocké "/upload/..." par erreur
        if (pathOnly.startsWith("upload/")) {
            pathOnly = "uploads/" + pathOnly.substring("upload/".length());
        } else {
            return;
        }
    }

    // uploadRoot pointe déjà vers .../uploads
    String relative = pathOnly.substring("uploads/".length()); // products/x.jpg
    Path filePath = uploadRoot.resolve(relative).normalize();

    // sécurité: rester dans uploadRoot
    if (!filePath.startsWith(uploadRoot)) return;

    try {
        System.out.println("DELETE FILE => " + filePath);
        Files.deleteIfExists(filePath);
    } catch (Exception e) {
        // IMPORTANT : ne jamais casser la suppression du produit
        System.out.println("DELETE FILE FAILED => " + filePath + " | " + e.getMessage());
    }
}
}
