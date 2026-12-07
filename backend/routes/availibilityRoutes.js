import express from 'express'
import { listAvailibility, saveAvailibility } from '../controller/availibilitycontroller.js'
import auth from '../middleware/auth.js'

const router= express.Router();

router.get('/', auth, listAvailibility);
router.put('/', auth, saveAvailibility);

export default router;