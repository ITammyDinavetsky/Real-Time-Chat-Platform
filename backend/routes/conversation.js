import express from 'express';
const router = express.Router();
import {GetConversationsControl, GetConversationControl,AddConversationControl,UpdateConversationControl,DeleteConversationControl} from '../control/conversation.js';
router.get('/',GetConversationsControl);
router.get('/:id',GetConversationControl);
router.post('/',AddConversationControl);
router.put ('/',UpdateConversationControl);
router.delete('/:id',DeleteConversationControl);
export default router;