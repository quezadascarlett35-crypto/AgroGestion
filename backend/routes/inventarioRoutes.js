import { Router } from 'express';
import { crearMovimiento, getInventario } from '../controllers/inventarioController.js';

const router = Router();

router.get('/', getInventario);
router.post('/movimientos', crearMovimiento);

export default router;