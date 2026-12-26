import { RequestHandler } from "express";
import * as productService from '../services/product.service.js';
import { createProductSchema, listProductsSchema, productIdSchema, updateProductSchema } from "../validators/product.validator.js";
import { AppError } from "../utils/apperror.js";

export const createProduct: RequestHandler = async (req, res) => {
    const data = createProductSchema.parse(req.body);
    const product = await productService.createProduct(data, req.user!.id);
    res.status(201).json({ error: null, data: product });
}

export const listProducts: RequestHandler = async (req, res) => {
    const { offset, limit, name, categoryId, low } = listProductsSchema.parse(req.query);
    const products = await productService.listProducts(offset, limit, name, categoryId, low);
    res.status(200).json({ error: null, data: products });
}

export const getProduct: RequestHandler = async (req, res) => {
    const { id } = productIdSchema.parse(req.params);
    const product = await productService.getProductByIdWithDetails(id);
    if (!product) throw new AppError('Produto não encontrado', 404);
    res.status(200).json({ error: null, data: product });
}

export const updateProduct: RequestHandler = async (req, res) => {
    const { id } = productIdSchema.parse(req.params);
    const data = updateProductSchema.parse(req.body);
    const updatedProduct = await productService.updateProduct(id, data, req.user!.id);
    if (!updatedProduct) throw new AppError('Produto não encontrado', 404);
    res.status(200).json({ error: null, data: updatedProduct });
}

export const deleteProduct: RequestHandler = async (req, res) => {
    const { id } = productIdSchema.parse(req.params);
    const deletedProduct = await productService.deleteProduct(id);
    if (!deletedProduct) throw new AppError('Produto não encontrado', 404);
    res.status(200).json({ error: null, data: null });
}