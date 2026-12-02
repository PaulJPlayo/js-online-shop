import {
  addToCart,
  getCartCount,
  getCartItems,
  getCartTotal,
  OutOfStockError,
  ProductNotFoundError,
  removeFromCart
} from "./cart.js";
import { loadProducts } from "./products.js";

const errorMessage = document.getElementById("error-message");

function renderCart() {
  const cartItems = document.getElementById("cart-items");
  const items = getCartItems();
  cartItems.replaceChildren();

  for (const item of items) {
    const row = document.createElement("li");
    const details = document.createElement("span");
    const removeButton = document.createElement("button");

    details.textContent = `${item.productName} · $${item.price.toFixed(2)} each · Quantity: ${item.quantity} `;
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove ${item.productName} from cart`);
    removeButton.addEventListener("click", () => {
      const nextRow = row.nextElementSibling ?? row.previousElementSibling;
      const nextProductName = nextRow?.dataset.productName;
      removeFromCart(item.productName);
      renderCart();

      const nextButton = Array.from(cartItems.children)
        .find((cartRow) => cartRow.dataset.productName === nextProductName)
        ?.querySelector("button");
      (nextButton ?? document.getElementById("cart-heading")).focus();
    });

    row.dataset.productName = item.productName;
    row.append(details, removeButton);
    cartItems.append(row);
  }

  cartItems.hidden = items.length === 0;
  document.getElementById("cart-empty").hidden = items.length !== 0;
  document.getElementById("cart-total").textContent = `$${getCartTotal().toFixed(2)}`;
  document.getElementById("cart-count").textContent = String(getCartCount());
}

function renderProducts(productsToDisplay) {
  const productGrid = document.getElementById("product-grid");
  productGrid.textContent = "";

  for (const product of productsToDisplay) {
    const card = document.createElement("article");
    const name = document.createElement("h3");
    const category = document.createElement("p");
    const price = document.createElement("p");
    const addButton = document.createElement("button");

    name.textContent = product.productName;
    category.textContent = product.category;
    price.textContent = `$${product.price.toFixed(2)}`;
    addButton.type = "button";
    addButton.textContent = "Add to Cart";
    addButton.addEventListener("click", () => {
      addButton.disabled = true;

      try {
        addToCart(product.productName);
        renderCart();
        errorMessage.textContent = "";
      } catch (error) {
        if (error instanceof OutOfStockError) {
          errorMessage.textContent = "This item is out of stock.";
        } else if (error instanceof ProductNotFoundError) {
          errorMessage.textContent = "We couldn't find this item.";
        } else {
          errorMessage.textContent = "We couldn't add this item. Please try again.";
        }
      } finally {
        addButton.disabled = false;
      }
    });

    card.append(name, category, price, addButton);
    productGrid.append(card);
  }
}

function renderCategoryFilters(products) {
  const categoryFilters = document.getElementById("category-filters");
  const categories = new Set(products.map((product) => product.category));

  const allButton = document.createElement("button");
  allButton.type = "button";
  allButton.textContent = "All";
  allButton.addEventListener("click", () => renderProducts(products));
  categoryFilters.append(allButton);

  for (const category of categories) {
    const categoryButton = document.createElement("button");
    categoryButton.type = "button";
    categoryButton.textContent = category;
    categoryButton.addEventListener("click", () => {
      renderProducts(products.filter((product) => product.category === category));
    });
    categoryFilters.append(categoryButton);
  }
}

const catalogStatus = document.getElementById("catalog-status");
catalogStatus.textContent = "Loading products…";
const products = await loadProducts((message) => {
  errorMessage.textContent = message;
});
catalogStatus.textContent = "";

if (products.length > 0) {
  renderCategoryFilters(products);
  renderProducts(products);
} else if (!errorMessage.textContent) {
  catalogStatus.textContent = "No products are currently available.";
}
