import express from 'express';
const router = express.Router();
import { AddConectedController,UpdateConectedController,DeleteConectedController,GetConectedController } from '../control/Conected.js';
router.post('/',AddConectedController);
router.put('/',UpdateConectedController);
router.get('/:conversationId',GetConectedController);
router.delete('/:id',DeleteConectedController);
export default router;