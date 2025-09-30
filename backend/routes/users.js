import express from 'express';
const router = express.Router();
import { GetUsersControl,GetUserControl,AddUserControl,DeleteUserControl ,UpdateUserControl } from '../control/users.js';

router.post('/register',AddUserControl);
router.post('/login', GetUserControl);
router.get('/',GetUsersControl);
router.delete('/:id',DeleteUserControl);
router.put('/',UpdateUserControl);
export default router;