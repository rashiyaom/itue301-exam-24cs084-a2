const appointmentEvents = require('../events/appointmentEvents');

/**
 * Simulates sending an SMS reminder asynchronously without blocking the HTTP response.
 */
appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | ${appointmentNo} | Dr. ${doctorName} | ${date} ${timeSlot}`
    );
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(
      `[REMINDER] done  | ${new Date().toISOString()} | ${appointmentNo} | SMS reminder sent`
    );
  } catch (err) {
    console.error(`[REMINDER] error | ${new Date().toISOString()} | ${err.message}`);
  }
});
