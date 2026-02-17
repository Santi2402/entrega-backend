import express from "express";

import http from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";
import { engine } from "express-handlebars";

import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";

import { connectDB } from "./config/db.js"; 

import ProductsMongoDAO from "./dao/mongo/products.mongo.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const PORT = 8080;

const MONGO_URL = "mongodb+srv://santiagopantin:admin@cluster0.laajvzn.mongodb.net/ecommerce?appName=Cluster0";

connectDB(MONGO_URL);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.resolve("public")));

// Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));


// API routes (Entrega 1)
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);

// Views routes (Entrega 2)
app.use("/", viewsRouter);

// Sockets
const productsDAO = new ProductsMongoDAO();

io.on("connection", async (socket) => {
  try {
    const result = await productsDAO.getProducts({ limit: 100, page: 1 });
    socket.emit("products:list", result.docs || []);
  } catch (error) {
    socket.emit("products:error", error.message);
  }

  socket.on("product:create", async (payload) => {
    try {
      await productsDAO.createProduct(payload);

      const result = await productsDAO.getProducts({ limit: 100, page: 1 });
      io.emit("products:list", result.docs || []);
    } catch (error) {
      socket.emit("products:error", error.message);
    }
  });

  socket.on("product:delete", async (pid) => {
    try {
      await productsDAO.deleteProduct(pid);

      const result = await productsDAO.getProducts({ limit: 100, page: 1 });
      io.emit("products:list", result.docs || []);
    } catch (error) {
      socket.emit("products:error", error.message);
    }
  });
});


server.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
