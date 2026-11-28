const prisma = require('../../config/prisma');
const AppError = require('../../utils/AppError');
const { generateTrackingNumber, generateDeliveryPin } = require('../../utils/idGenerators');
const { VALID_TRANSITIONS } = require('./parcel.schema');

async function createParcel(data, createdById) {
  const trackingNumber = generateTrackingNumber();
  const deliveryPin = generateDeliveryPin();

  const result = await prisma.$transaction(async (tx) => {
    const parcel = await tx.parcel.create({
      data: {
        trackingNumber,
        deliveryPin,
        senderName: data.senderName,
        senderPhone: data.senderPhone,
        pickupAddress: data.pickupAddress,
        pickupLat: data.pickupLat,
        pickupLng: data.pickupLng,
        recipientName: data.recipientName,
        recipientPhone: data.recipientPhone,
        destinationAddress: data.destinationAddress,
        destinationLat: data.destinationLat,
        destinationLng: data.destinationLng,
        weightKg: data.weightKg,
        deliveryType: data.deliveryType,
        estimatedDeliveryAt: new Date(data.estimatedDeliveryAt),
        routeGeometry: data.routeGeometry,
        status: 'PENDING',
        currentCheckpointId: null,
        createdById,
      },
    });

    const trackingEvent = await tx.trackingEvent.create({
      data: {
        parcelId: parcel.id,
        status: 'PENDING',
        locationName: data.pickupAddress,
        lat: data.pickupLat,
        lng: data.pickupLng,
        notes: 'Parcel registered',
        createdById,
      },
    });

    return { parcel, trackingEvent };
  });

  return result;
}

async function listParcels() {
  return prisma.parcel.findMany({
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
      currentCheckpoint: {
        select: { id: true, name: true, city: true },
      },
      delivery: {
        include: {
          agent: {
            select: { id: true, name: true },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

async function getParcelById(id) {
  const parcel = await prisma.parcel.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      currentCheckpoint: { select: { id: true, name: true, city: true, code: true } },
      trackingEvents: {
        orderBy: { createdAt: 'asc' },
        include: {
          checkpoint: { select: { id: true, name: true, city: true } },
          createdBy: { select: { id: true, name: true, role: true } },
        },
      },
      delivery: {
        include: {
          agent: {
            select: { id: true, name: true, email: true, phone: true, vehicleInfo: true },
          },
          assignedBy: { select: { id: true, name: true } },
        },
      },
      proofOfDelivery: true,
    },
  });

  if (!parcel) {
    throw new AppError('Parcel not found', 404, 'NOT_FOUND');
  }

  return parcel;
}

async function updateParcel(id, data) {
  const updateData = { ...data };
  if (updateData.estimatedDeliveryAt) {
    updateData.estimatedDeliveryAt = new Date(updateData.estimatedDeliveryAt);
  }

  try {
    return await prisma.parcel.update({
      where: { id },
      data: updateData,
    });
  } catch (err) {
    if (err.code === 'P2025') {
      throw new AppError('Parcel not found', 404, 'NOT_FOUND');
    }
    throw err;
  }
}

async function createEvent(parcelId, data, userId) {
  const parcel = await prisma.parcel.findUnique({ where: { id: parcelId } });
  if (!parcel) {
    throw new AppError('Parcel not found', 404, 'NOT_FOUND');
  }

  const allowed = VALID_TRANSITIONS[parcel.status] || [];
  if (!allowed.includes(data.status)) {
    throw new AppError(
      `Cannot transition from ${parcel.status} to ${data.status}`,
      400,
      'INVALID_TRANSITION'
    );
  }

  let checkpointId = data.checkpointId || null;
  let locationName = data.locationName;
  let lat = data.lat;
  let lng = data.lng;

  if (checkpointId) {
    const cp = await prisma.checkpoint.findUnique({ where: { id: checkpointId } });
    if (!cp) {
      throw new AppError('Checkpoint not found', 404, 'CHECKPOINT_NOT_FOUND');
    }
    locationName = locationName || cp.name;
    lat = typeof lat === 'number' ? lat : cp.lat;
    lng = typeof lng === 'number' ? lng : cp.lng;
  }

  const result = await prisma.$transaction(async (tx) => {
    const event = await tx.trackingEvent.create({
      data: {
        parcelId,
        checkpointId,
        status: data.status,
        locationName,
        lat,
        lng,
        notes: data.notes || null,
        createdById: userId,
      },
      include: {
        checkpoint: { select: { id: true, name: true, city: true } },
        createdBy: { select: { id: true, name: true, role: true } },
      },
    });

    const updated = await tx.parcel.update({
      where: { id: parcelId },
      data: {
        status: data.status,
        currentCheckpointId: checkpointId || parcel.currentCheckpointId,
      },
    });

    return { parcel: updated, event };
  });

  return result;
}

module.exports = {
  createParcel,
  listParcels,
  getParcelById,
  updateParcel,
  createEvent,
};
