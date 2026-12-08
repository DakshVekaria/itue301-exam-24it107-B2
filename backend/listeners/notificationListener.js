const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} — SMS for ${trackingId} to ${email || 'customer'} (dest: ${destinationCity})`
    );
    await delay(2000);
    console.log(
      `[NOTIFY] done  ${new Date().toISOString()} — SMS sent for ${trackingId}`
    );
  } catch (err) {
    console.error('[NOTIFY] error:', err.message);
  }
});

parcelEvents.on('error', (err) => {
  console.error('[NOTIFY] emitter error:', err.message);
});

