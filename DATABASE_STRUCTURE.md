# Hospital Management System - Database Structure

## Overview
This document describes the MongoDB database structure for the Hospital Management System (HMS) project.

## Database: `hospitalManagement`

### Collections

#### 1. Users Collection
**Model File:** `models/User.js`
**Description:** Stores information about all system users (patients, doctors, admins)

**Schema:**
```javascript
{
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
  phone: String,
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  },
  dateOfBirth: Date,
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  medicalHistory: [{
    condition: String,
    diagnosisDate: Date,
    treatment: String
  }],
  appointments: [{
    date: Date,
    doctor: String,
    reason: String,
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled'],
      default: 'scheduled'
    }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

#### 2. Appointments Collection
**Model File:** `models/Appointment.js`
**Description:** Manages patient appointments with doctors

**Schema:**
```javascript
{
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  reason: { type: String, required: true },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

#### 3. MedicalHistory Collection
**Model File:** `models/MedicalHistory.js`
**Description:** Stores detailed medical history records for patients

**Schema:**
```javascript
{
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  condition: { type: String, required: true },
  diagnosisDate: { type: Date, required: true },
  treatment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

#### 4. Doctors Collection
**Model File:** `models/Doctor.js`
**Description:** Stores doctor-specific information and availability

**Schema:**
```javascript
{
  name: { type: String, required: true },
  specialization: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  availability: [{
    day: { type: String, required: true },
    time: { type: String, required: true }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

## Relationships

1. **User ↔ Appointment**: One-to-Many (One user can have multiple appointments)
2. **User ↔ MedicalHistory**: One-to-Many (One user can have multiple medical history entries)
3. **Doctor ↔ Appointment**: One-to-Many (One doctor can have multiple appointments)

## Indexes

- **Users Collection**:
  - `email`: Unique index for fast lookups and duplicate prevention
  - `role`: Index for filtering users by role

- **Appointments Collection**:
  - `patient`: Index for finding all appointments for a patient
  - `doctor`: Index for finding all appointments for a doctor
  - `date`: Index for date-based queries

- **MedicalHistory Collection**:
  - `patient`: Index for finding medical history for a patient

- **Doctors Collection**:
  - `email`: Unique index
  - `specialization`: Index for filtering doctors by specialty

## Data Migration

The system has been migrated from SQLite to MongoDB. All existing user data has been successfully transferred to the new MongoDB database.

## Connection Details

- **Database Name**: `hospitalManagement`
- **Connection String**: `mongodb://localhost:27017/hospitalManagement`
- **Port**: 27017

## Usage

The application now uses MongoDB as the primary database for all operations including:
- User registration and authentication
- Appointment management
- Medical history tracking
- Doctor information management

All existing functionality has been updated to work with MongoDB while maintaining backward compatibility.
