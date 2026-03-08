import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { OrderService } from '../../../shared/services/api.services';
import { Order, OrderStatus } from '../../../shared/models/models';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css']
})
export class OrdersComponent implements OnInit {
  downloadingId: number | null = null;
  orders: Order[] = [];
  loading = false;

  constructor(
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;

    this.orderService.getUserOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement commandes:', err);
        this.loading = false;
      }
    });
  }

  getStatusLabel(status: OrderStatus): string {
    const labels: Record<string, string> = {
      PENDING: 'En attente',
      CONFIRMED: 'Confirmée',
      SHIPPED: 'Expédiée',
      DELIVERED: 'Livrée',
      CANCELLED: 'Annulée'
    };

    const key = String(status).toUpperCase();
    return labels[key] || String(status);
  }

  getStatusClass(status: OrderStatus): string {
    return String(status).toLowerCase(); 
  }

  getPaymentMethodLabel(method: string): string {
    const labels: Record<string, string> = {
      WALLET: 'Portefeuille',
      CREDIT_CARD: 'Carte de crédit',
      DEBIT_CARD: 'Carte de débit'
    };
    return labels[method] || method;
  }

  viewOrderDetails(order: Order): void {
    

    console.log('Détails commande:', order);
  }
onDownloadInvoice(orderId: number) {
    this.downloadingId = orderId;

    this.orderService.downloadInvoice(orderId)
      .pipe(finalize(() => (this.downloadingId = null)))
      .subscribe({
        next: (blob) => {
          this.saveBlobAsFile(blob, `invoice-order-${orderId}.pdf`);
        },
        error: () => {
          alert("Impossible de télécharger la facture. Vérifie que tu es bien connecté et que la commande t'appartient.");
        }
      });
  }
  private saveBlobAsFile(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}
}