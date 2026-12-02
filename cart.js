import { products } from "./products.js";

export class ProductNotFoundError extends Error {}
export class OutOfStockError extends Error {}

const cart = [];

export function addToCart(productName) {
  const product = products.find((item) => item.productName === productName);

  if (!product) {
    throw new ProductNotFoundError(`Product not found: ${productName}`);
  }

  if (!product.inStock) {
    throw new OutOfStockError(`Product out of stock: ${productName}`);
  }

  const existingItem = cart.find((item) => item.productName === productName);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  return getCartCount();
}

export function removeFromCart(productName) {
  const index = cart.findIndex((item) => item.productName === productName);
  if (index !== -1) {
    cart.splice(index, 1);
  }
}

export function getCartItems() {
  return cart.map((item) => ({ ...item }));
}

export function getCartCount() {
  return cart.reduce((count, item) => count + item.quantity, 0);
}

export function getCartTotal() {
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}
