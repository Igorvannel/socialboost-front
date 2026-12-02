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
  | "queued"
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
  fullName?: string | null;
  phoneNumber?: string | null;
  balance: number;
  roles: string[];
  createdAt?: string | null;
}

/** GET /api/users (admin): the account as stored, roles as { id, name } objects. */
export interface AdminUser {
  id: number;
  username: string;
  email: string;
  fullName: string | null;
  phoneNumber: string | null;
  balance: number | string | null;
  roles: (string | { id?: number; name: string })[];
  createdAt: string | null;
  lastLogin: string | null;
  enabled: boolean;
}

export interface SmmService {
  id: string;
  name: string;
  description?: string | null;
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
  orderNumber: string;
  serviceId?: string;
  service: string;
  platform: Platform;
  link: string;
  quantity: number;
  cost: number;
  refundedAmount: number;
  status: OrderStatus;
  startCount?: number | null;
  remains?: number | null;
  createdAt: string;
  updatedAt?: string | null;
  /** Still waiting to leave for a provider: the customer may cancel it (refunded). */
  cancelable?: boolean;
  /** Guarantee refill: AVAILABLE (can ask now), WAIT (asked < 24 h ago), SUPPORT (through support), EXPIRED, NONE. */
  refillState?: "AVAILABLE" | "WAIT" | "SUPPORT" | "EXPIRED" | "NONE";
  refillUntil?: string | null;
  refillNextAt?: string | null;
  refillRequestedAt?: string | null;
}

export interface OrderResult {
  id: number;
  orderNumber: string;
  serviceName: string;
  quantity: number;
  charge: number;
  balance: number;
  status: OrderStatus;
}

export interface OrderRules {
  minOrderXaf: number;
  currency: string;
}

/* ==================== ADMIN ==================== */

export interface AdminService {
  id: string;
  name: string;
  platform: Platform;
  category: ServiceCategory;
  quality: "standard" | "high" | "low";
  provider: string;
  providerServiceId: number;
  providerOfferName: string | null;
  cost: number | null;
  backupProvider: string | null;
  backupProviderServiceId: number | null;
  backupOfferName: string | null;
  backupCost: number | null;
  sellingPrice: number;
  marginPercent: number | null;
  suggestedPrice: number | null;
  minOrder: number;
  maxOrder: number;
  unit: string;
  guarantee: string | null;
  speed: string | null;
  enabled: boolean;
  autoDisabledReason: string | null;
  lastPriceCheckAt: string | null;
}

export interface Provider {
  code: string;
  name: string;
  apiUrl: string;
  hasKey: boolean;
  keyHint: string | null;
  enabled: boolean;
  priority: number;
  balance: number | null;
  currency: string | null;
  offerCount: number | null;
  lastCheckedAt: string | null;
  lastSyncAt: string | null;
  lastError: string | null;
}

export interface ProviderOffer {
  provider: string;
  serviceId: number;
  name: string;
  category: string;
  rateUsd: number;
  costXaf: number;
  min: number;
  max: number;
  refillApi: boolean;
  cancel: boolean;
  dripfeed: boolean;
}

export interface SourceOption {
  provider: string;
  providerName: string;
  providerEnabled: boolean;
  providerServiceId: number;
  offerName: string;
  offerCategory: string | null;
  rateUsd: number;
  cost: number;
  sellingPrice: number;
  marginPercent: number | null;
  suggestedPrice: number;
  minQty: number | null;
  maxQty: number | null;
  refillApi: boolean;
  score: number;
  matchReason: string | null;
}

export interface ProviderMigrationLine {
  serviceId: string;
  serviceName: string;
  platform: Platform;
  category: ServiceCategory;
  quality: "standard" | "high" | "low";
  enabled: boolean;
  currentProvider: string;
  currentServiceId: number | null;
  currentCost: number | null;
  targetProvider: string;
  targetServiceId: number | null;
  targetOfferName: string | null;
  targetOfferCategory: string | null;
  targetRateUsd: number | null;
  targetCost: number | null;
  sellingPrice: number;
  marginPercent: number | null;
  suggestedPrice: number | null;
  minQty: number | null;
  maxQty: number | null;
  refillApi: boolean;
  score: number;
  matchReason: string | null;
  warning: string | null;
  alreadyOnTarget: boolean;
}

export interface MigrationResult {
  serviceId: string;
  ok: boolean;
  message: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
}

export interface PricingSettings {
  usdXafRate: number;
  targetMarginPercent: number;
  orderMinMarginPercent: number;
  minOrderXaf: number;
  autoSwitch: boolean;
  autoDisable: boolean;
  lastRunAt: string | null;
}

export interface PriceCheck {
  serviceId: string;
  name: string;
  provider: string;
  providerServiceId: number;
  cost: number | null;
  sellingPrice: number;
  marginPercent: number | null;
  action: "OK" | "SWITCHED" | "DISABLED" | "REENABLED" | "LOW_MARGIN" | "STILL_DISABLED";
  detail: string | null;
}

export interface AdminOrder {
  id: number;
  orderNumber: string;
  username: string;
  serviceKey: string | null;
  serviceName: string | null;
  platform: Platform | null;
  link: string;
  quantity: number;
  charge: number;
  providerCost: number | null;
  refundedAmount: number | null;
  provider: string | null;
  providerServiceId: number | null;
  providerOrderId: number | null;
  status: OrderStatus;
  queueReason: "FUNDS" | "UNREACHABLE" | "UNCERTAIN" | null;
  lastError: string | null;
  sendAttempts: number | null;
  createdAt: string;
  queuedAt: string | null;
  refillRequestedAt: string | null;
  refillStatus: "requested" | "uncertain" | null;
  refillProviderId: string | null;
  refillError: string | null;
  refillCount: number | null;
}

/** GET /api/admin/stats?days=N (amounts in FCFA). */
export interface AdminStats {
  days: number;
  from: string;
  topUps: number;
  topUpCount: number;
  orders: number;
  sales: number;
  providerCost: number;
  refunds: number;
  grossMargin: number;
  queuedOrders: number;
  canceledOrders: number;
  newUsers: number;
  series: { date: string; topUps: number; sales: number; providerCost: number; refunds: number; grossMargin: number; orders: number }[];
}

export interface QueueSummary {
  provider: string;
  orders: number;
  providerCostXaf: number;
}

export interface RelaunchResult {
  orderId: number;
  orderNumber: string;
  status: OrderStatus;
  message: string;
}

export type TransactionType = "deposit" | "order_payment" | "admin_adjustment" | "refund";

/** GET /api/transactions/me: amount is always positive, the type gives the direction (admin adjustments are signed). */
export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  balanceAfter: number | null;
  description: string | null;
  orderNumber: string | null;
  createdAt: string;
}

/* ==================== PAIEMENTS (SmartPay) ==================== */

export interface PaymentOptions {
  enabled: boolean;
  methods: { code: "COLLECT_MTN" | "COLLECT_ORANGE" | "SMARTPAY"; label: string }[];
  minAmountXaf: number;
  maxAmountXaf: number;
  currency: string;
}

export interface DepositView {
  reference: string;
  amount: number;
  currency: string;
  method: string;
  methodLabel: string;
  status: "pending" | "completed" | "failed" | "expired";
  checkoutUrl: string | null;
  failureReason: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface PaymentSettingsView {
  enabled: boolean;
  baseUrl: string;
  keyId: string | null;
  mode: "LIVE" | "TEST";
  hasApiSecret: boolean;
  hasWebhookSecret: boolean;
  returnUrl: string | null;
  cancelUrl: string | null;
  expiresInMinutes: number;
  minAmountXaf: number;
  maxAmountXaf: number;
  methods: string[];
  webhookUrl: string;
}

export interface AdminDeposit {
  reference: string;
  username: string;
  amount: number;
  method: string;
  status: DepositView["status"];
  failureReason: string | null;
  transactionNo: string | null;
  createdAt: string;
  completedAt: string | null;
}
