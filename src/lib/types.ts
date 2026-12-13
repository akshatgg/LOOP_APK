export type ConditionGrade = "new_with_tags" | "like_new" | "gently_used" | "used";

export type ProductStatus = "active" | "reserved" | "sold";
export type ProductDetailStatus = "draft" | "active" | "reserved" | "sold" | "removed";

export type ImageKind = "front" | "back" | "label" | "defect" | "detail";

export interface SellerSummary {
  id: string;
  display_name: string;
  avatar_url: string | null;
  city: string | null;
  rating_avg: number | null;
  rating_count: number;
  phone_verified: boolean;
  is_sample: boolean;
}

export interface ProductCard {
  id: string;
  title: string;
  brand_name: string | null;
  category_slug: string | null;
  price_paise: number;
  original_price_paise: number | null;
  size_label: string | null;
  condition_grade: ConditionGrade;
  condition_label: string;
  colour: string | null;
  city: string | null;
  image_url: string | null;
  status: ProductStatus;
  is_sample: boolean;
  wishlist_count: number;
  is_wishlisted: boolean;
  seller: SellerSummary;
  published_at: string | null;
}

export interface ImageOut {
  id: string;
  url: string;
  kind: string;
  position: number;
  width: number | null;
  height: number | null;
}

export interface MeasurementOut {
  key: string;
  label: string;
  value_cm: number;
}

export interface DisclosureOut {
  issue: string;
  label: string;
  present: boolean;
  severity: string | null;
  note: string | null;
}

export interface ConditionCardOut {
  grade: ConditionGrade | null;
  label: string | null;
  description: string | null;
  declared_by: "seller";
  inspected_by_loop: false;
  issues: DisclosureOut[];
  issues_answered: number;
  issues_present: number;
  photos: Record<string, number>;
  label_photo_unavailable: boolean;
  hygiene_declared: boolean;
}

export interface SellerPanelOut extends SellerSummary {
  member_since: string;
  completed_sales: number;
  active_listings: number;
  response_rate: number | null;
}

export interface DeliveryOut {
  ships_from_city: string | null;
  shipping_fee_paise: number;
  protection_fee_paise: number;
  shipping_is_flat_rate: boolean;
  simulated: boolean;
  note: string;
}

export interface OwnerFieldsOut {
  pickup_pincode: string | null;
  package_weight_grams: number;
  state: string | null;
  publish_problems: string[];
  view_count: number;
}

export interface ProductCategorySummary {
  id: string;
  slug: string;
  name: string;
}

export interface ProductBrandSummary {
  id: string;
  slug: string;
  name: string;
  tier: string;
}

export interface ProductDetailOut {
  id: string;
  title: string;
  description: string;
  status: ProductDetailStatus;
  category: ProductCategorySummary | null;
  brand: ProductBrandSummary | null;
  brand_name: string | null;
  brand_other: string | null;
  size_label: string | null;
  colour: string | null;
  style: string | null;
  price_paise: number | null;
  original_price_paise: number | null;
  measurement_template: string;
  measurements: MeasurementOut[];
  images: ImageOut[];
  condition: ConditionCardOut;
  seller: SellerPanelOut;
  delivery: DeliveryOut | null;
  city: string | null;
  is_sample: boolean;
  is_owner: boolean;
  is_wishlisted: boolean;
  wishlist_count: number;
  published_at: string | null;
  created_at: string;
  removed_reason: string | null;
  owner: OwnerFieldsOut | null;
}

export interface ProductUpdate {
  category_slug?: string | null;
  brand_slug?: string | null;
  brand_other?: string | null;
  title?: string | null;
  description?: string | null;
  size_label?: string | null;
  colour?: string | null;
  style?: string | null;
  condition_grade?: ConditionGrade | null;
  price_paise?: number | null;
  original_price_paise?: number | null;
  measurement_template?: string | null;
  label_photo_unavailable?: boolean | null;
  hygiene_declared?: boolean | null;
  pickup_pincode?: string | null;
  city?: string | null;
  state?: string | null;
  package_weight_grams?: number | null;
}

export interface DisclosureIn {
  issue: string;
  present: boolean;
  severity?: string | null;
  note?: string | null;
}

export interface ListingAnalytics {
  views: number;
  wishlists: number;
  conversations: number;
  offers: number;
}

export interface SellerListingOut {
  id: string;
  title: string;
  status: string;
  price_paise: number | null;
  image_url: string | null;
  size_label: string | null;
  condition_label: string | null;
  created_at: string;
  published_at: string | null;
  sold_at: string | null;
  is_sample: boolean;
  publish_problems: string[];
  analytics: ListingAnalytics;
}

export interface SellerSummaryOut {
  listings: {
    active: number;
    draft: number;
    reserved: number;
    sold: number;
  };
  orders_to_action: number;
  orders_in_progress: number;
  earnings: {
    completed_paise: number;
    pending_paise: number;
    completed_orders: number;
    payouts_simulated: boolean;
  };
  total_views: number;
  pending_offers: number;
}

export interface PublicProfile extends SellerSummary {
  bio: string | null;
  member_since: string;
  completed_sales: number;
  active_listings: number;
  response_rate: number | null;
  id_verification: string;
}

export interface ReviewOut {
  id: string;
  rating: number;
  body: string | null;
  created_at: string;
  reviewer: {
    id: string;
    display_name: string;
    avatar_url: string | null;
  };
  verified_purchase: boolean;
}

export type FitVerdict =
  | "close"
  | "slightly_larger"
  | "slightly_smaller"
  | "larger"
  | "smaller";

export interface FitLineOut {
  key: string;
  label: string;
  garment_cm: number;
  yours_cm: number;
  difference_cm: number;
  verdict: FitVerdict;
}

export type FitComparisonOut =
  | {
      available: false;
      template: string;
      reason: "no_saved_measurements" | "not_measurable";
    }
  | {
      available: true;
      template: string;
      headline: string;
      summary: "similar" | "mixed" | "different" | "not_enough_data";
      disclaimer: string;
      lines: FitLineOut[];
      compared: number;
      missing_keys: string[];
    };

export type ConversationKind = "text" | "photo_request" | "size_question";

export interface ProductMini {
  id: string;
  title: string;
  price_paise: number | null;
  image_url: string | null;
  status: string;
}

export interface ConversationOut {
  id: string;
  product: ProductMini | null;
}

export type OfferStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "countered"
  | "withdrawn"
  | "expired"
  | "used";

export type OfferCanAction =
  | "accept"
  | "reject"
  | "counter"
  | "withdraw"
  | "checkout";

export interface OfferOut {
  id: string;
  conversation_id: string;
  product_id: string;
  amount_paise: number;
  status: OfferStatus;
  proposed_by_me: boolean;
  proposed_by_role: "buyer" | "seller";
  parent_offer_id: string | null;
  expires_at: string;
  accepted_until: string | null;
  created_at: string;
  can: OfferCanAction[];
}

export interface OfferWithProductOut extends OfferOut {
  product: ProductMini;
}

export interface ConversationLastMessage {
  body: string;
  kind: string;
  at: string;
  mine: boolean;
}

export interface ConversationSummaryOut {
  id: string;
  role: "buyer" | "seller";
  other: SellerSummary;
  product: ProductMini | null;
  last_message: ConversationLastMessage | null;
  unread: boolean;
  last_message_at: string | null;
}

export interface MessageOut {
  id: string;
  kind: string;
  body: string;
  mine: boolean;
  system: boolean;
  at: string;
  offer: OfferOut | null;
}

export interface ConversationDetailOut {
  id: string;
  role: "buyer" | "seller";
  other: SellerSummary;
  product: ProductMini | null;
  messages: MessageOut[];
  offers: OfferOut[];
  safety_tip: string;
}

export interface PostMessageOut extends ConversationDetailOut {
  warning: string | null;
}

export type ReportTargetType = "listing" | "user";

export interface ReportIn {
  target_type: ReportTargetType;
  target_id: string;
  reason: string;
  details?: string | null;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface Option {
  value: string;
  label: string;
  description?: string;
}

export interface CategoryMeta {
  id: string;
  slug: string;
  name: string;
  default_template: string;
  is_clothing: boolean;
  image_url: string | null;
}

export interface BrandOption {
  id: string;
  slug: string;
  name: string;
  tier: string;
}

export interface Meta {
  categories: CategoryMeta[];
  styles: Option[];
  colours: Option[];
  conditions: Option[];
  disclosure_issues: Option[];
  severities: Option[];
  measurement_templates: Record<string, { key: string; label: string }[]>;
  size_options: Record<string, string[]>;
  states: string[];
  cities_by_state: Record<string, string[]>;
  launch_cities: string[];
  fees: {
    protection_fixed_paise: number;
    protection_percent: number;
    shipping_bands: { max_grams: number; fee_paise: number }[];
    dispute_window_hours?: number;
    reservation_minutes?: number;
    offer_min_percent?: number;
    min_price_paise?: number;
    max_price_paise?: number;
  };
  dispute_reasons: Option[];
  report_reasons: Option[];
  brands_popular: BrandOption[];
}

export interface Collections {
  recent: ProductCard[];
  premium: ProductCard[];
  under_499: ProductCard[];
  almost_new: ProductCard[];
  essentials: ProductCard[];
}

export interface User {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  city: string | null;
  state: string | null;
  phone_masked: string | null;
  phone_verified: boolean;
  role: "user" | "admin";
  member_since: string;
  is_sample: boolean;
}

export type ProductSort = "newest" | "price_asc" | "price_desc" | "popular";

export interface ProductsQuery {
  q?: string;
  category?: string;
  brand?: string;
  size?: string;
  min_price?: number;
  max_price?: number;
  condition?: ConditionGrade[];
  style?: string[];
  colour?: string[];
  city?: string;
  sort?: ProductSort;
  page?: number;
  page_size?: number;
}

export interface WishlistToggleResponse {
  wishlisted: boolean;
  wishlist_count: number;
}

export interface AuthResponse {
  user: User;
  access_token: string;
}

export interface CartItem {
  product: ProductCard;
  available: boolean;
}

export interface CartGroup {
  seller: SellerSummary;
  items: CartItem[];
  available_product_ids: string[];
  items_total_paise: number;
  shipping_fee_paise: number;
  protection_fee_paise: number;
  total_paise: number;
}

export interface CartOut {
  groups: CartGroup[];
  count: number;
}

export interface AddressIn {
  full_name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  landmark?: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default?: boolean;
}

export interface AddressOut {
  id: string;
  full_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

export type PaymentMethod = "upi" | "card" | "netbanking";

export interface OrderItemOut {
  product_id: string;
  title: string;
  image_url: string | null;
  size_label: string | null;
  price_paise: number;
}

export interface QuoteIn {
  product_ids: string[];
  offer_id?: string | null;
}

export interface QuoteOut {
  seller: SellerSummary;
  items: OrderItemOut[];
  items_total_paise: number;
  shipping_fee_paise: number;
  protection_fee_paise: number;
  total_paise: number;
  offer_applied: boolean;
  shipping_is_flat_rate: boolean;
  payments_simulated: boolean;
}

export interface CheckoutIn {
  product_ids: string[];
  address_id: string;
  payment_method: PaymentMethod;
  offer_id?: string | null;
}

export interface PaymentOut {
  id: string;
  provider: string;
  method: PaymentMethod | string;
  status: string;
  amount_paise: number;
  refunded_paise: number;
  is_simulated: boolean;
  provider_order_id: string;
}

export interface TimelineStep {
  status: string;
  label: string;
  done: boolean;
  current: boolean;
  at: string | null;
}

export interface ShipmentEventOut {
  status: string;
  note: string | null;
  source: string;
  at: string;
}

export interface ShipmentOut {
  provider: string;
  is_simulated: boolean;
  status: string;
  awb_code: string | null;
  courier_name: string | null;
  events: ShipmentEventOut[];
}

export interface OrderDelivery {
  full_name?: string | null;
  phone?: string | null;
  line1?: string | null;
  line2?: string | null;
  landmark?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
}

export interface OrderReviewOut {
  rating: number;
  body: string | null;
  created_at: string;
}

export type OrderRole = "buyer" | "seller" | "admin";

export interface OrderSummaryOut {
  id: string;
  order_number: string;
  status: string;
  status_label: string;
  role: OrderRole;
  items: OrderItemOut[];
  total_paise: number;
  items_total_paise: number;
  counterpart: SellerSummary;
  created_at: string;
  placed_at: string | null;
  is_sample: boolean;
  needs_action: boolean;
}

export interface OrderOut extends OrderSummaryOut {
  shipping_fee_paise: number;
  protection_fee_paise: number;
  delivery: OrderDelivery;
  pickup_city: string | null;
  timeline: TimelineStep[];
  shipment: ShipmentOut | null;
  payment: PaymentOut | null;
  payment_due_by: string | null;
  delivered_at: string | null;
  protection_ends_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  actions: string[];
  dispute_id: string | null;
  review: OrderReviewOut | null;
}

export interface CheckoutOut {
  order: OrderOut;
  payment: PaymentOut;
}

export interface SimulatePaymentIn {
  outcome: "success" | "failure";
}

export type DisputeStatus =
  | "submitted"
  | "under_review"
  | "needs_evidence"
  | "resolved";

export type DisputeResolution =
  | "full_refund"
  | "partial_refund"
  | "return_and_refund"
  | "no_refund";

export interface DisputeSummaryOut {
  id: string;
  status: DisputeStatus;
  status_label: string;
  reason_label: string;
  role: "buyer" | "seller" | "admin";
  order_number: string;
  order_id: string;
  created_at: string;
  resolution_label: string | null;
}

export interface DisputeEvidenceOut {
  id: string;
  url: string | null;
  note: string | null;
  from: "buyer" | "seller" | "loop" | "system";
  at: string;
}

export interface DisputeEventOut {
  from_status: DisputeStatus | null;
  to_status: DisputeStatus;
  label: string;
  note: string | null;
  by: "buyer" | "seller" | "loop" | "system";
  at: string;
}

export interface DisputeOrderSummary {
  id: string;
  order_number: string;
  status: string;
  total_paise: number;
  items: {
    title: string;
    image_url: string | null;
    price_paise: number;
    product_id: string;
  }[];
  delivered_at: string | null;
}

export interface DisputeOut {
  id: string;
  role: "buyer" | "seller" | "admin";
  status: DisputeStatus;
  status_label: string;
  reason: string;
  reason_label: string;
  description: string;
  resolution: DisputeResolution | null;
  resolution_label: string | null;
  resolution_note: string | null;
  refund_paise: number | null;
  refund_simulated: boolean;
  created_at: string;
  resolved_at: string | null;
  order: DisputeOrderSummary;
  buyer: SellerSummary | null;
  seller: SellerSummary | null;
  evidence: DisputeEvidenceOut[];
  events: DisputeEventOut[];
  can_add_evidence: boolean;
  allowed_transitions: string[];
}

export interface NotificationOut {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read: boolean;
  created_at: string;
}

export type UserMeasurementsMap = Record<string, Record<string, number>>;

export interface MeUpdate {
  display_name?: string | null;
  bio?: string | null;
  city?: string | null;
  state?: string | null;
}

export interface PhoneStartOut {
  sent: boolean;
  phone_masked: string;
  dev_code?: string | null;
  simulated: boolean;
}

export interface AdminStatsOut {
  users: number;
  suspended_users: number;
  active_listings: number;
  orders_in_progress: number;
  completed_orders: number;
  open_disputes: number;
  open_reports: number;
  gmv_completed_paise: number;
}

export interface AdminUserOut {
  id: string;
  email: string;
  display_name: string;
  city: string | null;
  role: "user" | "admin";
  status: "active" | "suspended";
  phone_verified: boolean;
  created_at: string;
  active_listings: number;
  reports: number;
  is_sample: boolean;
}

export interface AdminListingOut {
  id: string;
  title: string;
  status: ProductDetailStatus;
  price_paise: number | null;
  image_url: string | null;
  seller_id: string;
  seller_name: string;
  city: string | null;
  published_at: string | null;
  removed_reason: string | null;
  removed_by_admin: boolean;
  reports: number;
  is_sample: boolean;
}

export interface AdminOrderOut {
  id: string;
  order_number: string;
  status: string;
  status_label: string;
  total_paise: number;
  buyer_name: string;
  seller_name: string;
  items: number;
  created_at: string;
  is_sample: boolean;
}

export interface AdminDisputeOut {
  id: string;
  status: DisputeStatus;
  status_label: string;
  reason: string;
  order_number: string;
  order_total_paise: number;
  created_at: string;
  resolution: DisputeResolution | null;
}

export interface AdminDisputeTransitionIn {
  to_status: "under_review" | "needs_evidence" | "resolved";
  note?: string | null;
  resolution?: DisputeResolution | null;
  refund_paise?: number | null;
}

export interface AdminReportOut {
  id: string;
  target_type: ReportTargetType;
  target_id: string;
  target_label: string;
  reason: string;
  details: string | null;
  status: "open" | "actioned" | "dismissed";
  created_at: string;
  reporter_name: string;
  resolution_note: string | null;
}

export interface AdminAuditLogOut {
  id: string;
  action: string;
  target_type: string;
  target_id: string;
  details: Record<string, unknown> | null;
  admin_name: string;
  created_at: string;
}
