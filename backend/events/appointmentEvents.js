const EventEmitter = require('events');

/**
 * Custom EventEmitter for MediSlot appointment lifecycle events.
 */
class AppointmentEvents extends EventEmitter {}

module.exports = new AppointmentEvents();
