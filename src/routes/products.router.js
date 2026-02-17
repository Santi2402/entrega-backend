import { Router } from "express";
import ProductsMongo from "../dao/mongo/products.mongo.js";

const router = Router();
const manager = new ProductsMongo();


// GET /api/products
router.get("/", async (req, res) => {
  try {
    const result = await manager.getProducts(req.query);

    const baseUrl = `${req.protocol}://${req.get("host")}${req.baseUrl}`;

    res.json({
      status: "success",
      payload: result.docs,
      totalPages: result.totalPages,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink: result.hasPrevPage
        ? `${baseUrl}?page=${result.prevPage}`
        : null,
      nextLink: result.hasNextPage
        ? `${baseUrl}?page=${result.nextPage}`
        : null,
    });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});


// GET /api/products/:pid
router.get("/:pid", async (req, res) => {
  try {
    const product = await manager.getProductById(req.params.pid);
    if (!product) return res.status(404).json({ status: "error", error: "Producto no encontrado" });
    res.json({ status: "success", payload: product });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});

// POST /api/products
router.post("/", async (req, res) => {
  try {
    const created = await manager.createProduct(req.body);
    res.status(201).json({ status: "success", payload: created });
  } catch (error) {
    res.status(400).json({ status: "error", error: error.message });
  }
});

// PUT /api/products/:pid
router.put("/:pid", async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        status: "error",
        error: "El body está vacío. Envía al menos un campo para actualizar."
      });
    }

    const updated = await manager.updateProduct(req.params.pid, req.body);
    if (!updated) return res.status(404).json({ status: "error", error: "Producto no encontrado" });

    res.json({ status: "success", payload: updated });
  } catch (error) {
    res.status(400).json({ status: "error", error: error.message });
  }
});


// DELETE /api/products/:pid
router.delete("/:pid", async (req, res) => {
  try {
    const deleted = await manager.deleteProduct(req.params.pid);
    if (!deleted) return res.status(404).json({ status: "error", error: "Producto no encontrado" });
    res.json({ status: "success", payload: true });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
});

export default router;
