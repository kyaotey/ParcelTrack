const { z } = require('zod');

const createParcelSchema = z.object({
  senderName: z.string().trim().min(1, 'Sender name is required'),
  senderPhone: z.string().trim().min(10, 'Sender phone is required'),
  pickupAddress: z.string().trim().min(5, 'Pickup address is required'),
  pickupLat: z.number().min(-90).max(90),
  pickupLng: z.number().min(-180).max(180),
  recipientName: z.string().trim().min(1, 'Recipient name is required'),
  recipientPhone: z.string().trim().min(10, 'Recipient phone is required'),
  destinationAddress: z.string().trim().min(5, 'Destination address is required'),
  destinationLat: z.number().min(-90).max(90),
  destinationLng: z.number().min(-180).max(180),
  weightKg: z.number().positive('Weight must be positive'),
  deliveryType: z.enum(['STANDARD', 'EXPRESS', 'SAME_DAY']).default('STANDARD'),
  estimatedDeliveryAt: z.string().datetime('Invalid ISO date'),
  routeGeometry: z.object({
    type: z.literal('LineString'),
    coordinates: z
      .array(z.tuple([z.number(), z.number()]))
      .min(2, 'At least 2 coordinates required'),
  }),
});

const updateParcelSchema = z
  .object({
    senderName: z.string().trim().min(2).optional(),
    senderPhone: z.string().trim().min(10).optional(),
    pickupAddress: z.string().trim().min(5).optional(),
    pickupLat: z.number().min(-90).max(90).optional(),
    pickupLng: z.number().min(-180).max(180).optional(),
    recipientName: z.string().trim().min(2).optional(),
    recipientPhone: z.string().trim().min(10).optional(),
    destinationAddress: z.string().trim().min(5).optional(),
    destinationLat: z.number().min(-90).max(90).optional(),
    destinationLng: z.number().min(-180).max(180).optional(),
    weightKg: z.number().positive().optional(),
    deliveryType: z.enum(['STANDARD', 'EXPRESS', 'SAME_DAY']).optional(),
    estimatedDeliveryAt: z.string().datetime().optional(),
  })
  .strict();

const VALID_TRANSITIONS = {
  PENDING: ['PICKED_UP', 'RETURNED'],
  PICKED_UP: ['IN_TRANSIT', 'FAILED_ATTEMPT', 'RETURNED'],
  IN_TRANSIT: ['OUT_FOR_DELIVERY', 'FAILED_ATTEMPT', 'RETURNED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'FAILED_ATTEMPT', 'RETURNED'],
  FAILED_ATTEMPT: ['OUT_FOR_DELIVERY', 'RETURNED'],
  DELIVERED: [],
  RETURNED: [],
};

const createEventSchema = z
  .object({
    status: z.enum([
      'PENDING',
      'PICKED_UP',
      'IN_TRANSIT',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'FAILED_ATTEMPT',
      'RETURNED',
    ]),
    checkpointId: z.string().uuid().optional(),
    locationName: z.string().trim().min(2).optional(),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
    notes: z.string().trim().max(500).optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.checkpointId ||
      (data.locationName && typeof data.lat === 'number' && typeof data.lng === 'number'),
    { message: 'Provide either checkpointId, or all of locationName, lat, lng' }
  );

module.exports = {
  createParcelSchema,
  updateParcelSchema,
  createEventSchema,
  VALID_TRANSITIONS,
};
