require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('../config/db');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Ananya Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Patel',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Kavita Shah',
    specialization: 'Pediatrics',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Desai',
    specialization: 'Orthopedics',
    consultationFee: 750,
    isAvailable: false,
  },
];

async function seedDatabase() {
  try {
    await connectDB();

    await Doctor.deleteMany({});
    const insertedDoctors = await Doctor.insertMany(SEED_DOCTORS);
    console.log(`Seeded ${insertedDoctors.length} doctors (including 1 unavailable).`);

    // Seed a doctor login account (since /register always creates role: 'patient')
    const doctorEmail = 'doctor@medislot.com';
    const existingDoctorUser = await User.findOne({ email: doctorEmail });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Ananya Mehta',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log(`Seeded doctor user: ${doctorEmail} / Doctor@123`);
    } else {
      console.log(`Doctor user already exists: ${doctorEmail}`);
    }

    // Seed a sample patient account for quick testing
    const patientEmail = 'patient@medislot.com';
    const existingPatient = await User.findOne({ email: patientEmail });
    if (!existingPatient) {
      const hashedPassword = await bcrypt.hash('Patient@123', 10);
      await User.create({
        name: 'Aarav Sharma',
        email: patientEmail,
        password: hashedPassword,
        phone: '9123456780',
        role: 'patient',
      });
      console.log(`Seeded patient user: ${patientEmail} / Patient@123`);
    } else {
      console.log(`Patient user already exists: ${patientEmail}`);
    }
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedDatabase();
