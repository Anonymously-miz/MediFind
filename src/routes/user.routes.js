const { Router } = require('express');
const { protect } = require('../middleware/auth.middleware');
const { getMe, updateMe } = require('../controllers/user.controller');

const router = Router();

router.use(protect); // every route below needs a valid access token

router.get('/me', getMe);
router.patch('/me', updateMe);

module.exports = router;