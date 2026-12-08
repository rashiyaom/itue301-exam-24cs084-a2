const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const appointmentEvents = require('../events/appointmentEvents');

const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

/**
 * Normalizes a date string/value to UTC midnight so same-day bookings compare equal.
 */
function toUtcMidnight(dateInput) {
  const parsed = new Date(dateInput);
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
}

/**
 * Generates a unique appointment number like MS1733645000123456.
 */
function generateAppointmentNo() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `MS${Date.now()}${randomDigits}`;
}

/**
 * POST /api/v1/appointments
 * Books an appointment for the authenticated patient.
 */
async function bookAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;
    const normalizedDate = toUtcMidnight(date);

    // (a) Verify doctor exists and is available
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor does not exist or is currently unavailable',
      });
    }

    // (b) Check for slot clash (non-cancelled appointment on same doctor, date, timeSlot)
    const existingClash = await Appointment.findOne({
      doctorId,
      date: normalizedDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingClash) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for the selected doctor',
      });
    }

    // (c) Compute fee on the server (ignore any client-sent fee)
    const fee =
      visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    // (d) Generate unique appointmentNo
    const appointmentNo = generateAppointmentNo();

    // (e) Save appointment
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: normalizedDate,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
    });

    await appointment.populate('doctorId', 'name specialization');

    // Emit non-blocking background reminder event
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: normalizedDate.toISOString().split('T')[0],
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      appointment,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/appointments/my
 * Lists the logged-in patient's appointments sorted by newest date first.
 */
async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/appointments/:id/cancel
 * Cancels an appointment owned by the logged-in user (only if status is booked).
 */
async function cancelAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked appointments can be cancelled',
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/appointments/:id/status
 * Advances appointment status forward-only: booked -> checked-in -> in-consultation -> completed.
 */
async function updateAppointmentStatus(req, res, next) {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    const currentIndex = STATUS_FLOW.indexOf(appointment.status);
    if (currentIndex === -1 || currentIndex === STATUS_FLOW.length - 1) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance status from '${appointment.status}'`,
      });
    }

    const expectedNextStatus = STATUS_FLOW[currentIndex + 1];
    const requestedStatus = req.body.status;

    if (requestedStatus && requestedStatus !== expectedNextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition: '${appointment.status}' can only move to '${expectedNextStatus}'`,
      });
    }

    appointment.status = expectedNextStatus;
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/appointments/doctor
 * Lists appointments for the logged-in doctor (matched by name) sorted by date and timeSlot.
 */
async function getDoctorAppointments(req, res, next) {
  try {
    const doctorUser = await User.findById(req.user.id).lean();
    let filter = {};
    if (doctorUser) {
      const doctorDoc = await Doctor.findOne({ name: doctorUser.name }).lean();
      if (doctorDoc) {
        filter = { doctorId: doctorDoc._id };
      }
    }

    const appointments = await Appointment.find(filter)
      .sort({ date: 1, timeSlot: 1 })
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  bookAppointment,
  getMyAppointments,
  getDoctorAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
