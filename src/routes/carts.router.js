import { Router } from "express";
import CartsMongoDAO from "../dao/mongo/carts.mongo.js";
import ProductsMongoDAO from "../dao/mongo/products.mongo.js";


const router = Router();

const cartsManager = new CartsMongoDAO();
const productsManager = new ProductsMongoDAO();

// POST /api/carts -> crear carrito
router.post("/", async (req, res) => {
  try {
    const cart = await cartsManager.createCart();
    res.status(201).json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});

// GET /api/carts/:cid -> traer carrito con populate
router.get("/:cid", async (req, res) => {
  try {
    const cart = await cartsManager.getCartById(req.params.cid);
    if (!cart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });

    res.json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});

// POST /api/carts/:cid/product/:pid -> agregar producto al carrito
router.post("/:cid/products/:pid", async (req, res) => {
  try {
    const product = await productsManager.getProductById(req.params.pid);
    if (!product) return res.status(404).json({ status: "error", error: "Producto no encontrado" });

    const cart = await cartsManager.addProduct(req.params.cid, product._id.toString());
    if (!cart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });

    res.json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});

// DELETE /api/carts/:cid/products/:pid -> eliminar producto del carrito
router.delete("/:cid/products/:pid", async (req, res) => {
  try {
    const cart = await cartsManager.deleteProduct(req.params.cid, req.params.pid);
    if (!cart) return res.status(404).json({ status: "error", error: "Carrito o producto no encontrado" });

    res.json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});

// PUT /api/carts/:cid -> reemplazar todos los productos del carrito
router.put("/:cid", async (req, res) => {
  try {
    const { products } = req.body;

    // Validación de formato del body
    if (!Array.isArray(products)) {
      return res.status(400).json({
        status: "error",
        error: "El body debe ser un objeto con { products: [...] }",
      });
    }

    // Validación de items
    for (const item of products) {
      const quantity = Number(item.quantity);

      if (!item.product) {
        return res.status(400).json({
          status: "error",
          error: "Cada item debe incluir 'product' (id del producto)",
        });
      }

      if (!Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({
          status: "error",
          error: "Cada item debe incluir 'quantity' como entero > 0",
        });
      }
    }

    // Llamada al DAO
    const cart = await cartsManager.updateCartProducts(req.params.cid, products);

    if (!cart) {
      return res.status(404).json({
        status: "error",
        error: "Carrito no encontrado",
      });
    }

    res.json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});

// PUT /api/carts/:cid/products/:pid -> actualizar SOLO quantity
router.put("/:cid/products/:pid", async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        status: "error",
        error: "Quantity debe ser un entero mayor a 0"
      });
    }

    const cart = await cartsManager.updateProductQuantity(
      req.params.cid,
      req.params.pid,
      quantity
    );

    if (!cart) {
      return res.status(404).json({
        status: "error",
        error: "Carrito o producto no encontrado"
      });
    }

    res.json({ status: "success", payload: cart });

  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});



// DELETE /api/carts/:cid -> vaciar carrito
router.delete("/:cid", async (req, res) => {
  try {
    const cart = await cartsManager.clearCart(req.params.cid);
    if (!cart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });

    res.json({ status: "success", payload: cart });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});

export default router;
