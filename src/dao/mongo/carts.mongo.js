import mongoose from "mongoose";
import { CartModel } from "../../models/cart.model.js";

export default class CartsMongoDAO {
    async createCart() {
        return CartModel.create({ products: [] });
    }

    async getCartById(cid) {
        if (!mongoose.Types.ObjectId.isValid(cid)) return null;
        return CartModel.findById(cid).populate("products.product").lean();
    }

    async addProduct(cid, pid) {
        if (!mongoose.Types.ObjectId.isValid(cid) || !mongoose.Types.ObjectId.isValid(pid)) return null;

        const cart = await CartModel.findById(cid);
        if (!cart) return null;

        const idx = cart.products.findIndex((p) => p.product.toString() === pid);
        if (idx >= 0) cart.products[idx].quantity += 1;
        else cart.products.push({ product: pid, quantity: 1 });

        await cart.save();
        return CartModel.findById(cid).populate("products.product").lean();
    }

    async deleteProduct(cid, pid) {
        if (!mongoose.Types.ObjectId.isValid(cid) || !mongoose.Types.ObjectId.isValid(pid)) return null;

        const updated = await CartModel.findByIdAndUpdate(
            cid,
            { $pull: { products: { product: pid } } },
            { new: true }
        ).populate("products.product").lean();

        return updated;
    }

    async updateCartProducts(cid, productsArray) {
        // productsArray = [{ product: "<pid>", quantity: 2 }, ...]
        if (!mongoose.Types.ObjectId.isValid(cid)) return null;

        const normalized = productsArray.map((p) => ({
            product: p.product,
            quantity: Number(p.quantity) || 1,
        }));

        const updated = await CartModel.findByIdAndUpdate(
            cid,
            { products: normalized },
            { new: true }
        ).populate("products.product").lean();

        return updated;
    }

    async updateProductQuantity(cid, pid, quantity) {
        if (!mongoose.Types.ObjectId.isValid(cid) || !mongoose.Types.ObjectId.isValid(pid)) return null;

        const q = Number(quantity);
        if (!Number.isFinite(q) || q < 1) throw new Error("quantity debe ser un número >= 1");

        const cart = await CartModel.findById(cid);
        if (!cart) return null;

        const idx = cart.products.findIndex((p) => p.product.toString() === pid);
        if (idx === -1) return null;

        cart.products[idx].quantity = q;
        await cart.save();

        return CartModel.findById(cid).populate("products.product").lean();
    }

    async clearCart(cid) {
        if (!mongoose.Types.ObjectId.isValid(cid)) return null;

        const updated = await CartModel.findByIdAndUpdate(
            cid,
            { products: [] },
            { new: true }
        ).populate("products.product").lean();

        return updated;
    }
}
