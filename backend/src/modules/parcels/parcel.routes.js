const express = require('express');
const { validate } = require('../../middleware/validate');
const { authenticate, authorize } = require('../../middleware/auth');
const { createParcelSchema, updateParcelSchema, createEventSchema } = require('./parcel.schema');
const parcelController = require('./parcel.controller');

const router = express.Router();

router.use(authenticate);
router.use(authorize('ADMIN'));

router.post('/', validate(createParcelSchema), parcelController.create);
router.get('/', parcelController.list);
router.get('/:id', parcelController.getById);
router.patch('/:id', validate(updateParcelSchema), parcelController.update);
router.post('/:id/events', validate(createEventSchema), parcelController.createEvent);

module.exports = router;
