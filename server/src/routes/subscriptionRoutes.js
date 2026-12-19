const express = require('express');
const controller = require('../controllers/subscriptionController');

const router = express.Router();
router.route('/').get(controller.listSubscriptions).post(controller.createSubscription);
router.route('/:id').all(controller.validateId)
  .get(controller.getSubscription)
  .patch(controller.updateSubscription)
  .delete(controller.deleteSubscription);

module.exports = router;
