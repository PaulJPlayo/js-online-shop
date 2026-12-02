export let products = [];

export async function loadProducts(onError) {
  try {
    const response = await fetch("https://dummyjson.com/products");
    if (!response.ok) {
      throw new Error(`Catalog request failed: ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data?.products)) {
      throw new Error("Invalid product catalog");
    }

    products = data.products.map((product) => {
      if (!Number.isInteger(product?.id) ||
          typeof product.title !== "string" || !product.title.trim() ||
          typeof product.category !== "string" || !product.category.trim() ||
          !Number.isFinite(product.price) || product.price < 0 ||
          !Number.isInteger(product.stock) || product.stock < 0) {
        throw new Error("Invalid product data");
      }

      return {
        id: product.id,
        productName: product.title,
        price: product.price,
        category: product.category,
        inStock: product.stock > 0
      };
    });
  } catch {
    products = [];
    onError?.("We couldn't load the products. Please try again later.");
  }

  return products;
}
