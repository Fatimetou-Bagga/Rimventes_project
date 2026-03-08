package com.rimventes.services;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.rimventes.models.Order;
import com.rimventes.models.OrderItem;
import com.rimventes.models.User;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.Locale;


/**
 * Génère une facture (PDF) pour une commande.
 *
 * Dépendance: OpenPDF (com.github.librepdf:openpdf)
 */
@Service
public class PdfInvoiceService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
private static final NumberFormat MONEY_FMT = NumberFormat.getNumberInstance(Locale.FRANCE);

static {
    MONEY_FMT.setMinimumFractionDigits(2);
    MONEY_FMT.setMaximumFractionDigits(2);
}
    public byte[] generateInvoicePdf(Order order) {
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            Document doc = new Document(PageSize.A4, 36, 36, 36, 36);
            PdfWriter.getInstance(doc, out);

            doc.open();

            // Fonts
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16);
            Font hFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11);
            Font normal = FontFactory.getFont(FontFactory.HELVETICA, 10);

            // Header
            Paragraph title = new Paragraph("Facture - RIMVentes", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            doc.add(title);
            doc.add(Chunk.NEWLINE);

            // Invoice meta
            PdfPTable meta = new PdfPTable(2);
            meta.setWidthPercentage(100);
            meta.setSpacingAfter(10);
            meta.setWidths(new float[]{1f, 1f});

            addMeta(meta, "N° Commande", String.valueOf(order.getId()), hFont, normal);
            addMeta(meta, "Date", order.getCreatedAt() != null ? order.getCreatedAt().format(DATE_FMT) : "-");
            addMeta(meta, "Statut", String.valueOf(order.getStatus()));
            addMeta(meta, "Paiement", String.valueOf(order.getPaymentMethod()));
            doc.add(meta);

            // Customer
            User u = order.getUser();
            Paragraph customerTitle = new Paragraph("Client", hFont);
            doc.add(customerTitle);
            doc.add(new Paragraph(fullName(u) + " (" + safe(u.getEmail()) + ")", normal));
            if (u != null && u.getPhone() != null && !u.getPhone().trim().isEmpty()) {
                doc.add(new Paragraph("Téléphone: " + u.getPhone(), normal));
            }
            if (u != null && u.getAddress() != null && !u.getAddress().trim().isEmpty()) {
                doc.add(new Paragraph("Adresse: " + u.getAddress(), normal));
            }
            doc.add(Chunk.NEWLINE);

            // Items table
            PdfPTable table = new PdfPTable(5);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{0.7f, 2.8f, 1.0f, 1.2f, 1.3f});

            addHeaderCell(table, "#", hFont);
            addHeaderCell(table, "Article", hFont);
            addHeaderCell(table, "Qté", hFont);
            addHeaderCell(table, "Prix", hFont);
            addHeaderCell(table, "Sous-total", hFont);

            int i = 1;
            for (OrderItem it : order.getOrderItems()) {
                table.addCell(cell(String.valueOf(i++), normal));
                table.addCell(cell(it.getProduct() != null ? safe(it.getProduct().getName()) : "-", normal));
                table.addCell(cell(String.valueOf(it.getQuantity()), normal));
                table.addCell(cell(money(it.getPrice()), normal));
                table.addCell(cell(money(it.getSubtotal()), normal));
            }

            doc.add(table);
            doc.add(Chunk.NEWLINE);

            // Total
            Paragraph total = new Paragraph("TOTAL: " + money(order.getTotalAmount()), hFont);
            total.setAlignment(Element.ALIGN_RIGHT);
            doc.add(total);

            doc.add(Chunk.NEWLINE);
            Paragraph footer = new Paragraph("Merci pour votre achat sur RIMVentes.", normal);
            footer.setAlignment(Element.ALIGN_CENTER);
            doc.add(footer);

            doc.close();
            return out.toByteArray();
        } catch (Exception e) {
            // RuntimeException pour déclencher un rollback si la génération est dans une transaction.
            throw new RuntimeException("Erreur lors de la génération de la facture PDF", e);
        }
    }

    private static void addMeta(PdfPTable meta, String k, String v) {
        Font kFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10);
        Font vFont = FontFactory.getFont(FontFactory.HELVETICA, 10);
        addMeta(meta, k, v, kFont, vFont);
    }

    private static void addMeta(PdfPTable meta, String k, String v, Font kFont, Font vFont) {
        PdfPCell c1 = new PdfPCell(new Phrase(k + ":", kFont));
        PdfPCell c2 = new PdfPCell(new Phrase(safe(v), vFont));
        c1.setBorder(Rectangle.NO_BORDER);
        c2.setBorder(Rectangle.NO_BORDER);
        meta.addCell(c1);
        meta.addCell(c2);
    }

    private static void addHeaderCell(PdfPTable t, String text, Font font) {
        PdfPCell c = new PdfPCell(new Phrase(text, font));
        c.setPadding(6);
        c.setHorizontalAlignment(Element.ALIGN_CENTER);
        t.addCell(c);
    }

    private static PdfPCell cell(String text, Font font) {
        PdfPCell c = new PdfPCell(new Phrase(safe(text), font));
        c.setPadding(6);
        return c;
    }

   private static String money(BigDecimal v) {
    if (v == null) return "-";
    return MONEY_FMT.format(v) + " MRU";
}

    private static String safe(String s) {
        return s == null ? "-" : s;
    }

    private static String fullName(User u) {
        if (u == null) return "-";
        String fn = u.getFirstName() == null ? "" : u.getFirstName();
        String ln = u.getLastName() == null ? "" : u.getLastName();
        String name = (fn + " " + ln).trim();
        return name.isEmpty() ? "-" : name;
    }
}
