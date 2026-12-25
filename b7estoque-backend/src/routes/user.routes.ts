import { RequestHandler } from 'express';
import { AppError } from '../utils/apperror.js';
import { Router } from "express";
import * as userController from '../controllers/user.controller.js';
import { uploadAvatar } from "../middlewares/upload.middleware.js";

const router = Router();

// Gestão de usuários é restrita a administradores; cada usuário pode ver e editar o próprio cadastro
const admin: RequestHandler = (req, res, next) =>
    req.user?.isAdmin ? next() : next(new AppError('Acesso restrito a administradores', 403));
const selfOrAdmin: RequestHandler = (req, res, next) =>
    req.user?.isAdmin || (req.user?.id === req.params.id && req.body?.isAdmin === undefined) ? next() : next(new AppError('Acesso restrito a administradores', 403));

// POST /api/users - Create a new user
router.post('/', admin, userController.createUser);

// GET /api/users - List users (with pagination)
router.get('/', admin, userController.listUsers);

// GET /api/users/:id - Get user by id
router.get('/:id', selfOrAdmin, userController.getUser);

// DELETE /api/users/:id - Delete user by id
router.delete('/:id', admin, userController.deleteUser);

// PUT /api/users/:id - Update user by id
router.put('/:id', uploadAvatar, selfOrAdmin, userController.updateUser);

export default router;