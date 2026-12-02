export let products = [];

const techCategories = new Map([
  ["laptops", "Laptops"],
  ["smartphones", "Smartphones"],
  ["tablets", "Tablets"],
  ["mobile-accessories", "Mobile Accessories"]
]);

export async function loadProducts(onError) {
  try {
    const [originalResponse, liveResponse] = await Promise.all([
      fetch(new URL("./original-products.json", import.meta.url)),
      fetch("https://dummyjson.com/products?limit=0")
    ]);
    if (!originalResponse.ok || !liveResponse.ok) {
      throw new Error("Catalog request failed");
    }

    const [originalProducts, data] = await Promise.all([
      originalResponse.json(),
      liveResponse.json()
    ]);
    if (!Array.isArray(originalProducts) || !Array.isArray(data?.products)) {
      throw new Error("Invalid product catalog");
    }

    const liveProducts = [];
    for (const product of data.products) {
      if (!Number.isInteger(product?.id) ||
          typeof product.title !== "string" || !product.title.trim() ||
          typeof product.category !== "string" || !product.category.trim() ||
          !Number.isFinite(product.price) || product.price < 0 ||
          !Number.isInteger(product.stock) || product.stock < 0) {
        throw new Error("Invalid product data");
      }

      const category = techCategories.get(product.category);
      if (!category) {
        continue;
      }

      liveProducts.push({
        id: product.id,
        productName: product.title,
        price: product.price,
        category,
        inStock: product.stock > 0
      });
    }

    const combinedProducts = [...originalProducts, ...liveProducts];
    const names = new Set(combinedProducts.map((product) => product.productName));
    if (names.size !== combinedProducts.length) {
      throw new Error("Duplicate product names");
    }

    products = combinedProducts;
  } catch {
    products = [];
    onError?.("We couldn't load the products. Please try again later.");
  }

  return products;
}
