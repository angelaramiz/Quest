import { Router } from 'express';
import { crearRuta, listarRutas, obtenerRutaCompleta, actualizarRuta } from '../controllers/roadmapController.js';

export const roadmapRouter = Router();

roadmapRouter.get('/', listarRutas);
roadmapRouter.post('/', crearRuta);
roadmapRouter.get('/:id', obtenerRutaCompleta);
roadmapRouter.patch('/:id', actualizarRuta);
