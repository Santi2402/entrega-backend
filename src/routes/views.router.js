import { Router } from "express";
import ProductsMongoDAO from "../dao/mongo/products.mongo.js";
import CartsMongoDAO from "../dao/mongo/carts.mongo.js";

const router = Router();
const productsDAO = new ProductsMongoDAO();
const cartsDAO = new CartsMongoDAO();

router.get("/", async (req, res) => {
    res.redirect("/products");
});

router.get("/realtimeproducts", async (req, res) => {
  try {
    const result = await productsDAO.getProducts({ limit: 100, page: 1 });

    // Soporta ambos formatos: mongoose-paginate (docs) o tu formato (payload)
    const products = result?.docs || result?.payload || [];

    res.render("realTimeProducts", { products });
  } catch (error) {
    res.status(500).send(error.message);
  }
});


router.get("/products", async (req, res) => {
  try {
    const { limit = 10, page = 1, sort, query } = req.query;

    const result = await productsDAO.getProducts({
      limit: Number(limit),
      page: Number(page),
      sort,
      query,
    });

    // OJO: tu DAO devuelve docs, no payload
    const products = result.docs;

    const baseUrl = `${req.protocol}://${req.get("host")}/products`;

    const prevLink = result.hasPrevPage
      ? `${baseUrl}?page=${result.prevPage}&limit=${limit}${sort ? `&sort=${sort}` : ""}${query ? `&query=${query}` : ""}`
      : null;

    const nextLink = result.hasNextPage
      ? `${baseUrl}?page=${result.nextPage}&limit=${limit}${sort ? `&sort=${sort}` : ""}${query ? `&query=${query}` : ""}`
      : null;

    res.render("index", {
      products, // <- ahora sí
      page: result.page,
      totalPages: result.totalPages,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink,
      nextLink,
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
});


// Detalle de producto
router.get("/products/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const product = await productsDAO.getProductById(pid);

    if (!product) return res.status(404).send("Producto no encontrado");

    // para el botón "Agregar al carrito" desde la vista detalle
    // (por ahora hardcodeo un cartId; después lo hacemos dinámico si querés)
    const cartId = req.query.cid || "";

    res.render("productDetail", {
      product,
      cartId,
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

// Vista carrito
router.get("/carts/:cid", async (req, res) => {
  try {
    const { cid } = req.params;

    const cart = await cartsDAO.getCartById(cid); // este debe hacer populate en tu DAO
    if (!cart) return res.status(404).send("Carrito no encontrado");

    res.render("cart", { cart });
  } catch (error) {
    res.status(500).send(error.message);
  }
});


export default router;
