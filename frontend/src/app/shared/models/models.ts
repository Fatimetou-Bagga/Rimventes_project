// src/app/shared/models/user.model.ts
export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  address?: string;
  phone?: string;
  role: 'ADMIN' | 'CLIENT';
  walletBalance: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  address?: string;
  phone?: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

// Product model
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image?: string;
  category: Category;
  createdAt: Date;
  updatedAt: Date;
}

// Category model
export interface Category {
  id: number;
  name: string;
  description?: string;
  image?: string;
  createdAt: Date;
}

// Cart models
export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  productPrice: number;
  productImage?: string;
  quantity: number;
  subtotal: number;
}

export interface CartResponse {
  items: CartItem[];
  total: number;
}

// Order models
export interface Order {
  id: number;
  userId: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  createdAt: Date;
  items: OrderItem[];
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED'
}

export enum PaymentMethod {
  WALLET = 'WALLET',
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD'
}

// Card models
export interface Card {
  id: number;
  cardNumber: string;
  cardHolderName: string;
  expiryDate: string;
  cardType: 'VISA' | 'MASTERCARD' | 'AMERICAN_EXPRESS';
}

export interface AddCardRequest {
  cardNumber: string;
  cardHolderName: string;
  expiryDate: string;
  cvv: string;
}
