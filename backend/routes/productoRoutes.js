import { Router } from 'express';
import { ProductoController } from '../controllers/productoController.js';

const router = Router();

router.get('/', ProductoController.listar);
router.get('/:id', ProductoController.obtenerPorId);
router.post('/', ProductoController.crear);
router.put('/:id', ProductoController.actualizar);
router.delete('/:id', ProductoController.eliminar);

export default router;