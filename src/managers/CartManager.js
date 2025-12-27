import { promises as fs } from "fs";
import path from "path";

export default class CartManager {
  constructor(filePath) {
    this.filePath = filePath;
  }

  async #readFile() {
    try {
      const data = await fs.readFile(this.filePath, "utf-8");
      return JSON.parse(data || "[]");
    } catch (error) {
      if (error.code === "ENOENT") return [];
      return [];
    }
  }

  async #writeFile(data) {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
  }

  #generateId(carts) {
    const maxId = carts.reduce((max, c) => (c.id > max ? c.id : max), 0);
    return maxId + 1;
  }

  async createCart() {
    const carts = await this.#readFile();

    const newCart = {
      id: this.#generateId(carts),
      products: [],
    };

    carts.push(newCart);
    await this.#writeFile(carts);

    return newCart;
  }

  async getCartById(id) {
    const carts = await this.#readFile();
    return carts.find((c) => String(c.id) === String(id)) || null;
  }

  async addProductToCart(cartId, productId) {
    const carts = await this.#readFile();
    const cartIndex = carts.findIndex((c) => String(c.id) === String(cartId));
    if (cartIndex === -1) return null;

    const cart = carts[cartIndex];

    const existingIndex = cart.products.findIndex(
      (item) => String(item.product) === String(productId)
    );

    if (existingIndex === -1) {
      cart.products.push({ product: String(productId), quantity: 1 });
    } else {
      cart.products[existingIndex].quantity += 1;
    }

    carts[cartIndex] = cart;
    await this.#writeFile(carts);

    return cart;
  }
}
