import { Router } from "express";
import path from "path";
import ProductManager from "../managers/ProductManager.js";

const router = Router();
const manager = new ProductManager(path.resolve("data/products.json"));

router.get("/", async (req, res) => {
    const products = await manager.getProducts();
    res.render("home", { products });
});

router.get("/realtimeproducts", async (req, res) => {
    const products = await manager.getProducts();
    res.render("realTimeProducts", { products });
});

export default router;
