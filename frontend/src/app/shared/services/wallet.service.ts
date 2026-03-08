import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WalletService {
  private apiUrl = `http://localhost:8080/api/wallet`;

  constructor(private http: HttpClient) {}

  getBalance(): Observable<{ balance: number }> {
    return this.http.get<{ balance: number }>(`${this.apiUrl}/balance`);
  }

  addFunds(payload: { amount: number; cardId: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/add-funds`, payload);
  }
}
