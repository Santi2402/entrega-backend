import { Router } from "express";
import path from "path";
import CartManager from "../managers/CartManager.js";
import ProductManager from "../managers/ProductManager.js";

const router = Router();

const cartsManager = new CartManager(path.resolve("data/carts.json"));
const productsManager = new ProductManager(path.resolve("data/products.json"));

// POST /api/carts -> crear carrito
router.post("/", async (req, res) => {
  try {
    const cart = await cartsManager.createCart();
    res.status(201).json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});

// GET /api/carts/:cid -> listar productos del carrito
router.get("/:cid", async (req, res) => {
  try {
    const cart = await cartsManager.getCartById(req.params.cid);
    if (!cart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });

    res.json({ status: "success", payload: cart.products });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});

// POST /api/carts/:cid/product/:pid -> agregar producto al carrito
router.post("/:cid/product/:pid", async (req, res) => {
  try {
    // Validar que exista el producto
    const product = await productsManager.getProductById(req.params.pid);
    if (!product) return res.status(404).json({ status: "error", error: "Producto no encontrado" });

    const cart = await cartsManager.addProductToCart(req.params.cid, req.params.pid);
    if (!cart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });

    res.json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});

export default router;
