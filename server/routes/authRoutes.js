import express from 'express';
import { login, checkStatus } from '../controllers/authController.js';

const router = express.Router();

// GET /api/auth/login
router.get('/login', login);

// GET /api/auth/status/:uuid
router.get('/status/:uuid', checkStatus);

export default router;