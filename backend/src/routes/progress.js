import { Router } from 'express';
import { actualizarProgreso } from '../controllers/progressController.js';

export const progressRouter = Router();

progressRouter.post('/', actualizarProgreso);
