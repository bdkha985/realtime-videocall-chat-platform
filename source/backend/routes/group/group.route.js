const express = require('express');
const router = express.Router();
const groupController = require('../../controllers/group/group.controller');
const authMiddleware = require('../../middlewares/auth.middleware');


router.use(authMiddleware);

router.get('/:groupId', groupController.getGroupDetails);
router.post('/:groupId/add-member', groupController.addMember);
router.post('/:groupId/remove-member', groupController.removeMember);
router.post('/:groupId/leave', groupController.leaveGroup);
router.post('/:groupId/disband', groupController.disbandGroup);
router.post('/:groupId/promote', groupController.promoteAdmin);
router.put('/:groupId', groupController.updateGroup);

module.exports = router;