import express from 'express';
const router = express.Router();
import { AddMessageControl ,DeleteMessageControl ,UpdateMessageControl} from '../control/message.js';

router.post('/',AddMessageControl);
router.delete('/:id',DeleteMessageControl);
router.put('/',UpdateMessageControl);
export default router;