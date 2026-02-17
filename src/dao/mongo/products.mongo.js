import { ProductModel } from "../../models/product.model.js";

export default class ProductsMongo {
    async getProducts({ limit = 10, page = 1, sort, query } = {}) {
        const filter = {};

        // query puede ser category o status (availability)
        if (query) {
            // si viene "true"/"false" lo tratamos como status
            if (query === "true" || query === "false") {
                filter.status = query === "true";
            } else {
                filter.category = query;
            }
        }

        const options = {
            limit: Number(limit) || 10,
            page: Number(page) || 1,
            lean: true,
        };

        if (sort === "asc") options.sort = { price: 1 };
        if (sort === "desc") options.sort = { price: -1 };

        // paginate manual (sin plugin) para mantenerlo simple
        const skip = (options.page - 1) * options.limit;

        const [docs, totalDocs] = await Promise.all([
            ProductModel.find(filter).sort(options.sort || {}).skip(skip).limit(options.limit).lean(),
            ProductModel.countDocuments(filter),
        ]);

        const totalPages = Math.ceil(totalDocs / options.limit) || 1;

        return {
            docs,
            totalDocs,
            totalPages,
            page: options.page,
            hasPrevPage: options.page > 1,
            hasNextPage: options.page < totalPages,
            prevPage: options.page > 1 ? options.page - 1 : null,
            nextPage: options.page < totalPages ? options.page + 1 : null,
        };
    }

    async getProductById(id) {
        return ProductModel.findById(id).lean();
    }

    async createProduct(data) {
        return ProductModel.create(data);
    }

    async updateProduct(id, updates) {
        delete updates._id;
        delete updates.id; // por si mandan id por error
        return ProductModel.findByIdAndUpdate(id, updates, { new: true }).lean();
    }

    async deleteProduct(id) {
        const res = await ProductModel.findByIdAndDelete(id);
        return !!res;
    }
}
