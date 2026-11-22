const rateLimit = require('express-rate-limit');

const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // Janela de 15 minutos
    max: 20, // Máximo de 20 requisições por IP nessa janela
    standardHeaders: true, 
    legacyHeaders: false,
    message: {
        error: 'Muitas tentativas de login a partir deste IP. Tente novamente mais tarde.',
    },
});

module.exports = { loginRateLimiter };