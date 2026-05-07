const express = require('express');
const router = express.Router();
const userController = require('../../controllers/user/user.controller');
const authMiddleware = require('../../middlewares/auth.middleware');

router.use(authMiddleware);

router.get('/groups', userController.getUserGroups);
router.post('/create-group', userController.createGroup);
router.get('/search', userController.searchUsers);
router.get('/private', userController.getPrivateChats);
router.get('/friends', userController.getFriends);

router.post('/request', userController.sendFriendRequest);
router.post('/request/accept', userController.acceptFriendRequest);
router.post('/request/reject', userController.rejectFriendRequest);
router.get('/requests', userController.getFriendRequests);

router.post('/unfriend', userController.unfriendUser);
router.post('/block', userController.blockUser);
router.post('/unblock', userController.unblockUser);

router.post('/change-password', userController.changePassword);

router.put('/profile', userController.updateUser); 

router.get('/:id', userController.getUserById);

module.exports = router;