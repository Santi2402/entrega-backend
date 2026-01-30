import express from "express";
import http from "http";
import { Server } from "socket.io";
import path from "path";
import { engine } from "express-handlebars";

import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";

import ProductManager from "./managers/ProductManager.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 8080;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.resolve("public")));

// Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.resolve("views"));

// API routes (Entrega 1)
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);

// Views routes (Entrega 2)
app.use("/", viewsRouter);

// Sockets
const manager = new ProductManager(path.resolve("data/products.json"));

io.on("connection", async (socket) => {
  socket.emit("products:list", await manager.getProducts());

  socket.on("product:create", async (payload) => {
    try {
      await manager.addProduct(payload);
      io.emit("products:list", await manager.getProducts());
    } catch (error) {
      socket.emit("products:error", error.message);
    }
  });

  socket.on("product:delete", async (pid) => {
    try {
      await manager.deleteProduct(pid);
      io.emit("products:list", await manager.getProducts());
    } catch (error) {
      socket.emit("products:error", error.message);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
