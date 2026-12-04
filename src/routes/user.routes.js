const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { getMe, updateMe, changePassword } = require('../controllers/user.controller');

const router = Router();

router.use(authenticate); // everything below requires a valid JWT

router.get('/me', getMe);
router.patch('/me', updateMe);
router.put('/me/password', changePassword);

module.exports = router;