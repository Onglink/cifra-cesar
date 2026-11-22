const { Router } = require('express');
const authController = require('../controllers/authController');
const cipherController = require('../controllers/cipherController');
const authMiddleware = require('../middlewares/authMiddleware');
const { loginRateLimiter } = require('../middlewares/rateLimiter');

const router = Router();

// Rotas Públicas (Autenticação)
router.post('/register', authController.register);
router.post('/login', loginRateLimiter, authController.login);

// Rotas Protegidas (Exigem JWT)
router.post('/encrypt', authMiddleware, cipherController.encryptMessage);
router.post('/decrypt', authMiddleware, cipherController.decryptMessage);
router.get('/history', authMiddleware, cipherController.getUserHistory);

module.exports = router;