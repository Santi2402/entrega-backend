import { promises as fs } from "fs";
import path from "path";

export default class ProductManager {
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

  #generateId(products) {
    const maxId = products.reduce((max, p) => (p.id > max ? p.id : max), 0);
    return maxId + 1;
  }

  async getProducts() {
    return await this.#readFile();
  }

  async getProductById(id) {
    const products = await this.#readFile();
    return products.find((p) => String(p.id) === String(id)) || null;
  }

  async addProduct(productData) {
    const requiredFields = [
      "title",
      "description",
      "code",
      "price",
      "status",
      "stock",
      "category",
      "thumbnails",
    ];

    for (const field of requiredFields) {
      if (productData[field] === undefined) {
        throw new Error(`Falta el campo requerido: ${field}`);
      }
    }

    const products = await this.#readFile();

    const codeExists = products.some((p) => p.code === productData.code);
    if (codeExists) throw new Error("El campo 'code' ya existe");

    const newProduct = {
      id: this.#generateId(products),
      title: String(productData.title),
      description: String(productData.description),
      code: String(productData.code),
      price: Number(productData.price),
      status: Boolean(productData.status),
      stock: Number(productData.stock),
      category: String(productData.category),
      thumbnails: Array.isArray(productData.thumbnails) ? productData.thumbnails : [],
    };

    products.push(newProduct);
    await this.#writeFile(products);
    return newProduct;
  }

  async updateProduct(id, updates) {
    const products = await this.#readFile();
    const index = products.findIndex((p) => String(p.id) === String(id));
    if (index === -1) return null;

    // no permitir actualizar el id
    const { id: ignored, ...rest } = updates;

    products[index] = { ...products[index], ...rest, id: products[index].id };
    await this.#writeFile(products);
    return products[index];
  }

  async deleteProduct(id) {
    const products = await this.#readFile();
    const exists = products.some((p) => String(p.id) === String(id));
    if (!exists) return false;

    const filtered = products.filter((p) => String(p.id) !== String(id));
    await this.#writeFile(filtered);
    return true;
  }
}
