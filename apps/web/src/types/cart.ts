import type { CatalogueProduct, CatalogueProductDetail } from "./catalogue";

export interface CartItem {
  id?: string;
  productId: string;
  variantId: string;
  productSlug: string;
  productName: string;
  variantName: string;
  sku: string;
  sellingPrice: string;
  compareAtPrice: string | null;
  currency: string;
  quantity: number;
  imageUrl: string | null;
  brandName: string;
  ramGb: number | null;
  storageGb: number | null;
}

export interface AddToCartInput {
  product: CatalogueProduct | CatalogueProductDetail;
  variantId: string;
  quantity?: number;
}

export interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: string;
  addItem: (input: AddToCartInput) => Promise<void>;
  removeItem: (variantId: string) => void;
  updateQuantity: (
    variantId: string,
    quantity: number,
  ) => void;
  clearCart: () => void;
  isHydrated: boolean;
}