import express from 'express';
import { createPayment, verifyPayment } from '../controllers/paymentController.js';

const router = express.Router();

// POST /api/payment/create
router.post('/create', createPayment);

// GET /api/payment/verify/:uuid
router.get('/verify/:uuid', verifyPayment);

export default router;