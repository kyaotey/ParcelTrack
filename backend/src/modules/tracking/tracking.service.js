const prisma = require('../../config/prisma');
const AppError = require('../../utils/AppError');

function maskPhone(phone) {
  if (!phone) return null;
  const trimmed = String(phone).trim();
  if (trimmed.length <= 4) return '****';
  if (trimmed.length <= 7) {
    return `${trimmed.slice(0, 2)}***${trimmed.slice(-2)}`;
  }
  return `${trimmed.slice(0, 6)}***${trimmed.slice(-4)}`;
}

async function getPublicParcel(trackingNumber) {
  const tn = String(trackingNumber || '').trim().toUpperCase();
  if (!tn) {
    throw new AppError('Tracking number is required', 400, 'VALIDATION_ERROR');
  }

  const parcel = await prisma.parcel.findUnique({
    where: { trackingNumber: tn },
    select: {
      id: true,
      trackingNumber: true,
      senderName: true,
      senderPhone: true,
      pickupAddress: true,
      pickupLat: true,
      pickupLng: true,
      recipientName: true,
      recipientPhone: true,
      destinationAddress: true,
      destinationLat: true,
      destinationLng: true,
      weightKg: true,
      deliveryType: true,
      status: true,
      estimatedDeliveryAt: true,
      routeGeometry: true,
      createdAt: true,
      updatedAt: true,
      currentCheckpoint: {
        select: { name: true, city: true },
      },
      trackingEvents: {
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          status: true,
          locationName: true,
          lat: true,
          lng: true,
          notes: true,
          createdAt: true,
          checkpoint: {
            select: { name: true, city: true },
          },
          createdBy: {
            select: { role: true },
          },
        },
      },
    },
  });

  if (!parcel) {
    throw new AppError('Parcel not found', 404, 'NOT_FOUND');
  }

  return {
    ...parcel,
    senderPhone: maskPhone(parcel.senderPhone),
    recipientPhone: maskPhone(parcel.recipientPhone),
  };
}

module.exports = { getPublicParcel };
