export type CartItem = {
  tentId: number;
  name: string;
  pricePerDay: number;
  startDate: string;
  endDate: string;
};

const CART_KEY = "tendabwi_cart";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("tendabwi-cart-updated"));
}

export function addToCart(item: CartItem) {
  const items = getCart().filter((entry) => entry.tentId !== item.tentId);
  saveCart([...items, item]);
}

export function removeFromCart(tentId: number) {
  saveCart(getCart().filter((item) => item.tentId !== tentId));
}
