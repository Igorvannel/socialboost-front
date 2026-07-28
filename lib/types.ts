export type Platform =
  | "instagram"
  | "tiktok"
  | "facebook"
  | "telegram"
  | "youtube"
  | "twitter";

export type ServiceCategory =
  | "followers"
  | "likes"
  | "views"
  | "comments"
  | "shares"
  | "saves"
  | "reactions";

export type OrderStatus =
  | "pending"
  | "in_progress"
  | "completed"
  | "partial"
  | "canceled";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  roles: string[];
  token: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  fullName?: string;
  balance: number;
  roles: string[];
}

export interface SmmService {
  id: number;
  name: string;
  platform: Platform;
  category: ServiceCategory;
  quality: "standard" | "high" | "low";
  sellingPrice: number; // FCFA pour 1000 unités
  minOrder: number;
  maxOrder: number;
  unit: string;
  guarantee?: string;
  active?: boolean;
  speed?: string;
}

export interface OrderHistoryItem {
  id: number;
  service: string;
  platform: Platform;
  link: string;
  quantity: number;
  cost: number;
  status: OrderStatus;
  createdAt: string;
}

export type TransactionType =
    | "deposit"
    | "order_payment"
    | "admin_adjustment"
    | "withdrawal"
    | "refund"
    | "fee";

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  description: string;
  createdAt: string;
}
