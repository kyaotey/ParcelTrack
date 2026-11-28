const parcelService = require('./parcel.service');

async function create(req, res, next) {
  try {
    const { parcel, trackingEvent } = await parcelService.createParcel(req.body, req.user.id);
    return res.status(201).json({
      success: true,
      data: { parcel, trackingEvent },
    });
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const parcels = await parcelService.listParcels();
    return res.status(200).json({
      success: true,
      data: { parcels, count: parcels.length },
    });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const parcel = await parcelService.getParcelById(req.params.id);
    return res.status(200).json({
      success: true,
      data: { parcel },
    });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const parcel = await parcelService.updateParcel(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      data: { parcel },
    });
  } catch (err) {
    next(err);
  }
}

async function createEvent(req, res, next) {
  try {
    const { parcel, event } = await parcelService.createEvent(
      req.params.id,
      req.body,
      req.user.id
    );
    return res.status(201).json({
      success: true,
      data: { parcel, event },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, getById, update, createEvent };
