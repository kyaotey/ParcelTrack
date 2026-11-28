const trackingService = require('./tracking.service');

async function track(req, res, next) {
  try {
    const parcel = await trackingService.getPublicParcel(req.params.trackingNumber);
    return res.status(200).json({
      success: true,
      data: { parcel },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { track };
