const mongoose = require('mongoose');
const User = require('./models/User');
const Appointment = require('./models/Appointment');
const Schedule = require('./models/Schedule');
const MedicalRecord = require('./models/MedicalRecord');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, './config.env') });

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`Connected to MongoDB`);
  } catch (error) {
    console.error(`Database connection error: ${error}`);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  try {
    await connectDB();

    await User.deleteMany({});
    await Appointment.deleteMany({});
    await Schedule.deleteMany({});
    await MedicalRecord.deleteMany({});

    console.log('Cleared existing data');

    // ═══════════════════════════════════════════════════════════
    // ADMIN
    // ═══════════════════════════════════════════════════════════
    const admin = new User({
      firstName: 'Admin', lastName: 'User',
      email: 'admin@example.com', password: 'adminpass123',
      role: 'admin', isActive: true, isEmailVerified: true,
      gender: 'other', phone: '5550000', dateOfBirth: '1980-01-01'
    });
    await admin.save();
    console.log('Created admin user');

    // ═══════════════════════════════════════════════════════════
    // DOCTORS (3)
    // [0] Dr. John Smith     — Cardiology
    // [1] Dr. Sarah Johnson  — Neurology
    // [2] Dr. Michael Brown  — General Medicine
    // ═══════════════════════════════════════════════════════════
    const doctors = [
      {
        firstName: 'John', lastName: 'Smith',
        email: 'doctor1@example.com', password: 'doctorpass123',
        role: 'doctor', specialization: 'Cardiology',
        licenseNumber: 'DOC001', yearsOfExperience: 10,
        isActive: true, isEmailVerified: true, isApproved: true, approvalStatus: 'approved',
        gender: 'male', phone: '5551001', dateOfBirth: '1975-03-15', consultationFee: 150
      },
      {
        firstName: 'Sarah', lastName: 'Johnson',
        email: 'doctor2@example.com', password: 'doctorpass123',
        role: 'doctor', specialization: 'Neurology',
        licenseNumber: 'DOC002', yearsOfExperience: 8,
        isActive: true, isEmailVerified: true, isApproved: true, approvalStatus: 'approved',
        gender: 'female', phone: '5551002', dateOfBirth: '1980-07-22', consultationFee: 175
      },
      {
        firstName: 'Michael', lastName: 'Brown',
        email: 'doctor3@example.com', password: 'doctorpass123',
        role: 'doctor', specialization: 'General Medicine',
        licenseNumber: 'DOC003', yearsOfExperience: 15,
        isActive: true, isEmailVerified: true, isApproved: true, approvalStatus: 'approved',
        gender: 'male', phone: '5551003', dateOfBirth: '1970-11-08', consultationFee: 125
      }
    ];

    const createdDoctors = [];
    for (const doctorData of doctors) {
      const doctor = new User(doctorData);
      await doctor.save();
      createdDoctors.push(doctor);
      console.log(`Created doctor: ${doctor.firstName} ${doctor.lastName} (${doctorData.specialization})`);
    }

    // ═══════════════════════════════════════════════════════════
    // PATIENTS (10)
    // ═══════════════════════════════════════════════════════════
    const patients = [
      { firstName: 'Alice', lastName: 'Williams', email: 'patient1@example.com', password: 'patientpass123', role: 'patient', isActive: true, isEmailVerified: true, gender: 'female', dateOfBirth: '1990-05-15', phone: '5550101' },
      { firstName: 'Bob', lastName: 'Davis', email: 'patient2@example.com', password: 'patientpass123', role: 'patient', isActive: true, isEmailVerified: true, gender: 'male', dateOfBirth: '1985-12-03', phone: '5550102' },
      { firstName: 'Carol', lastName: 'Miller', email: 'patient3@example.com', password: 'patientpass123', role: 'patient', isActive: true, isEmailVerified: true, gender: 'female', dateOfBirth: '1992-08-22', phone: '5550103' },
      { firstName: 'David', lastName: 'Chen', email: 'patient4@example.com', password: 'patientpass123', role: 'patient', isActive: true, isEmailVerified: true, gender: 'male', dateOfBirth: '1973-04-10', phone: '5550104' },
      { firstName: 'Emma', lastName: 'Thompson', email: 'patient5@example.com', password: 'patientpass123', role: 'patient', isActive: true, isEmailVerified: true, gender: 'female', dateOfBirth: '1997-09-28', phone: '5550105' },
      { firstName: 'Frank', lastName: 'Garcia', email: 'patient6@example.com', password: 'patientpass123', role: 'patient', isActive: true, isEmailVerified: true, gender: 'male', dateOfBirth: '1960-01-17', phone: '5550106' },
      { firstName: 'Grace', lastName: 'Lee', email: 'patient7@example.com', password: 'patientpass123', role: 'patient', isActive: true, isEmailVerified: true, gender: 'female', dateOfBirth: '1978-06-05', phone: '5550107' },
      { firstName: 'Henry', lastName: 'Wilson', email: 'patient8@example.com', password: 'patientpass123', role: 'patient', isActive: true, isEmailVerified: true, gender: 'male', dateOfBirth: '1987-11-30', phone: '5550108' },
      { firstName: 'Iris', lastName: 'Patel', email: 'patient9@example.com', password: 'patientpass123', role: 'patient', isActive: true, isEmailVerified: true, gender: 'female', dateOfBirth: '1968-03-22', phone: '5550109' },
      { firstName: 'James', lastName: 'Robinson', email: 'patient10@example.com', password: 'patientpass123', role: 'patient', isActive: true, isEmailVerified: true, gender: 'male', dateOfBirth: '1983-07-14', phone: '5550110' }
    ];

    const createdPatients = [];
    for (const patientData of patients) {
      const patient = new User(patientData);
      await patient.save();
      createdPatients.push(patient);
      console.log(`Created patient: ${patient.firstName} ${patient.lastName}`);
    }

    // ═══════════════════════════════════════════════════════════
    // HELPER FUNCTIONS
    // ═══════════════════════════════════════════════════════════
    const futureDate = (daysFromNow) => {
      const d = new Date();
      d.setDate(d.getDate() + daysFromNow);
      d.setHours(0, 0, 0, 0);
      return d;
    };

    const pastDate = (daysAgo) => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      d.setHours(0, 0, 0, 0);
      return d;
    };

    // ═══════════════════════════════════════════════════════════
    // APPOINTMENTS (~30)
    // Completed appointments come FIRST so completedApts[] indices are predictable
    // ═══════════════════════════════════════════════════════════
    const appointmentSeedData = [
      // ── COMPLETED (past) ──────────────────────────────────────
      // [0] Bob Davis + Dr. Smith (Cardiology) — Irregular heartbeat
      {
        patient: createdPatients[1]._id, doctor: createdDoctors[0]._id,
        appointmentDate: pastDate(3), appointmentTime: '09:30', duration: 30,
        status: 'completed', type: 'consultation',
        reason: 'Irregular heartbeat evaluation',
        consultationFee: 150,
        diagnosis: 'Benign premature ventricular contractions',
        prescription: 'Reduce caffeine intake; follow up in 3 months',
        notes: 'EKG performed. Results normal. Patient advised to reduce caffeine.'
      },
      // [1] Alice Williams + Dr. Johnson (Neurology) — Tension headaches
      {
        patient: createdPatients[0]._id, doctor: createdDoctors[1]._id,
        appointmentDate: pastDate(5), appointmentTime: '11:00', duration: 45,
        status: 'completed', type: 'consultation',
        reason: 'Initial neurological assessment for tension headaches',
        consultationFee: 175,
        diagnosis: 'Chronic tension-type headache',
        prescription: 'Amitriptyline 25mg at bedtime; stress management techniques',
        notes: 'MRI ordered to rule out secondary causes.'
      },
      // [2] Carol Miller + Dr. Brown (General Medicine) — Sore throat
      {
        patient: createdPatients[2]._id, doctor: createdDoctors[2]._id,
        appointmentDate: pastDate(7), appointmentTime: '11:00', duration: 30,
        status: 'completed', type: 'consultation',
        reason: 'Sore throat and ear pain',
        consultationFee: 125,
        diagnosis: 'Acute pharyngitis with mild otitis media',
        prescription: 'Amoxicillin 500mg TID for 7 days; ibuprofen PRN for pain',
        notes: 'Rapid strep test positive. Patient advised rest and fluids.'
      },
      // [3] David Chen + Dr. Smith (Cardiology) — Atrial fibrillation assessment
      {
        patient: createdPatients[3]._id, doctor: createdDoctors[0]._id,
        appointmentDate: pastDate(10), appointmentTime: '10:00', duration: 45,
        status: 'completed', type: 'specialist',
        reason: 'Referral for paroxysmal atrial fibrillation episodes',
        consultationFee: 150,
        diagnosis: 'Paroxysmal atrial fibrillation',
        prescription: 'Metoprolol 25mg BID; Eliquis 5mg BID for anticoagulation',
        notes: 'Holter monitor showed intermittent AFib. Rate and rhythm control initiated.'
      },
      // [4] Frank Garcia + Dr. Smith (Cardiology) — Heart failure evaluation
      {
        patient: createdPatients[5]._id, doctor: createdDoctors[0]._id,
        appointmentDate: pastDate(14), appointmentTime: '09:00', duration: 45,
        status: 'completed', type: 'consultation',
        reason: 'Progressive exertional dyspnea and lower extremity edema',
        consultationFee: 150,
        diagnosis: 'Congestive heart failure Stage II (NYHA Class II)',
        prescription: 'Furosemide 40mg daily; Lisinopril 20mg daily; low-sodium diet',
        notes: 'Echo showed EF 40%. BNP elevated at 450 pg/mL. Started on diuretic and ACE-I.'
      },
      // [5] Grace Lee + Dr. Smith (Cardiology) — Chest pain workup
      {
        patient: createdPatients[6]._id, doctor: createdDoctors[0]._id,
        appointmentDate: pastDate(8), appointmentTime: '14:00', duration: 30,
        status: 'completed', type: 'consultation',
        reason: 'Chest tightness with exertion over the past 2 weeks',
        consultationFee: 150,
        diagnosis: 'Non-cardiac chest pain; musculoskeletal origin likely',
        prescription: 'Naproxen 500mg BID for 7 days; stress test negative',
        notes: 'Troponin negative. EKG normal. Stress test negative. Reassurance provided.'
      },
      // [6] Emma Thompson + Dr. Johnson (Neurology) — Migraine assessment
      {
        patient: createdPatients[4]._id, doctor: createdDoctors[1]._id,
        appointmentDate: pastDate(8), appointmentTime: '10:00', duration: 45,
        status: 'completed', type: 'consultation',
        reason: 'Severe migraine with visual aura 4-5 times per month',
        consultationFee: 175,
        diagnosis: 'Migraine with aura (ICHD-3 code 1.2)',
        prescription: 'Sumatriptan 50mg PRN; Topiramate 25mg daily for prophylaxis',
        notes: 'Triggers identified: bright lights, hormonal changes, stress. Headache diary initiated.'
      },
      // [7] Henry Wilson + Dr. Johnson (Neurology) — Carpal tunnel
      {
        patient: createdPatients[7]._id, doctor: createdDoctors[1]._id,
        appointmentDate: pastDate(12), appointmentTime: '15:00', duration: 30,
        status: 'completed', type: 'consultation',
        reason: 'Bilateral hand numbness and tingling, worse at night',
        consultationFee: 175,
        diagnosis: 'Bilateral carpal tunnel syndrome, moderate severity',
        prescription: 'Wrist splints nightly; Gabapentin 300mg TID; ergonomic modifications',
        notes: 'NCV study confirmed moderate bilateral CTS. Surgical referral deferred.'
      },
      // [8] Iris Patel + Dr. Johnson (Neurology) — Peripheral neuropathy
      {
        patient: createdPatients[8]._id, doctor: createdDoctors[1]._id,
        appointmentDate: pastDate(20), appointmentTime: '14:00', duration: 45,
        status: 'completed', type: 'specialist',
        reason: 'Progressive numbness and burning pain in both feet',
        consultationFee: 175,
        diagnosis: 'Diabetic peripheral neuropathy',
        prescription: 'Gabapentin 300mg TID; optimize glycemic control',
        notes: 'EMG/NCV confirmed sensorimotor neuropathy. Coordination with PCP for diabetes management.'
      },
      // [9] David Chen + Dr. Johnson (Neurology) — Neuropathic pain
      {
        patient: createdPatients[3]._id, doctor: createdDoctors[1]._id,
        appointmentDate: pastDate(18), appointmentTime: '11:00', duration: 30,
        status: 'completed', type: 'consultation',
        reason: 'Persistent burning pain in lower back radiating to left leg',
        consultationFee: 175,
        diagnosis: 'Lumbar radiculopathy with neuropathic pain component',
        prescription: 'Duloxetine 60mg daily; physical therapy referral',
        notes: 'MRI lumbar spine shows L4-L5 disc herniation with nerve root compression.'
      },
      // [10] Henry Wilson + Dr. Brown (General Medicine) — Bronchitis
      {
        patient: createdPatients[7]._id, doctor: createdDoctors[2]._id,
        appointmentDate: pastDate(6), appointmentTime: '09:00', duration: 30,
        status: 'completed', type: 'consultation',
        reason: 'Productive cough for 10 days with low-grade fever',
        consultationFee: 125,
        diagnosis: 'Acute bronchitis, viral etiology',
        prescription: 'Benzonatate 100mg TID PRN cough; rest and hydration',
        notes: 'Chest X-ray clear. No bacterial superinfection. Supportive care recommended.'
      },
      // [11] Iris Patel + Dr. Brown (General Medicine) — Annual wellness
      {
        patient: createdPatients[8]._id, doctor: createdDoctors[2]._id,
        appointmentDate: pastDate(25), appointmentTime: '08:30', duration: 30,
        status: 'completed', type: 'routine-checkup',
        reason: 'Annual wellness examination and preventive screening',
        consultationFee: 125,
        diagnosis: 'Routine wellness; Type 2 diabetes — controlled',
        prescription: 'Continue Metformin 1000mg BID; repeat HbA1c in 3 months',
        notes: 'HbA1c 6.8%. Lipid panel satisfactory. Age-appropriate cancer screenings up to date.'
      },
      // [12] James Robinson + Dr. Brown (General Medicine) — Gastroenteritis
      {
        patient: createdPatients[9]._id, doctor: createdDoctors[2]._id,
        appointmentDate: pastDate(9), appointmentTime: '10:00', duration: 30,
        status: 'completed', type: 'consultation',
        reason: 'Nausea, vomiting, and diarrhea for 3 days',
        consultationFee: 125,
        diagnosis: 'Acute viral gastroenteritis',
        prescription: 'Ondansetron 4mg PRN nausea; oral rehydration therapy; BRAT diet',
        notes: 'Stool culture negative. No signs of dehydration. Self-limiting course expected.'
      },
      // [13] Emma Thompson + Dr. Brown (General Medicine) — Flu vaccine
      {
        patient: createdPatients[4]._id, doctor: createdDoctors[2]._id,
        appointmentDate: pastDate(30), appointmentTime: '14:00', duration: 15,
        status: 'completed', type: 'routine-checkup',
        reason: 'Annual influenza vaccination',
        consultationFee: 125,
        notes: 'Vaccine administered IM left deltoid. 15-min observation — no adverse reaction.'
      },
      // [14] Frank Garcia + Dr. Brown (General Medicine) — Diabetes check
      {
        patient: createdPatients[5]._id, doctor: createdDoctors[2]._id,
        appointmentDate: pastDate(16), appointmentTime: '09:30', duration: 30,
        status: 'completed', type: 'follow-up',
        reason: 'Type 2 diabetes quarterly follow-up and medication review',
        consultationFee: 125,
        diagnosis: 'Type 2 diabetes mellitus — suboptimal control',
        prescription: 'Increase Metformin to 1000mg BID; add Glipizide 5mg daily',
        notes: 'HbA1c 7.9% — above target. Dietary counseling reinforced.'
      },
      // [15] Grace Lee + Dr. Brown (General Medicine) — Allergies
      {
        patient: createdPatients[6]._id, doctor: createdDoctors[2]._id,
        appointmentDate: pastDate(11), appointmentTime: '11:30', duration: 30,
        status: 'completed', type: 'consultation',
        reason: 'Seasonal sneezing, nasal congestion, and itchy eyes',
        consultationFee: 125,
        diagnosis: 'Seasonal allergic rhinitis',
        prescription: 'Fluticasone nasal spray daily; Loratadine 10mg daily PRN',
        notes: 'Symptoms consistent with seasonal allergies. Avoidance measures discussed.'
      },

      // ── CANCELLED (past) ──────────────────────────────────────
      {
        patient: createdPatients[9]._id, doctor: createdDoctors[0]._id,
        appointmentDate: pastDate(4), appointmentTime: '15:00', duration: 30,
        status: 'cancelled', type: 'consultation',
        reason: 'Cardiac screening — patient rescheduled',
        consultationFee: 150,
        notes: 'Patient cancelled due to work conflict.'
      },

      // ── FUTURE (pending / confirmed) ──────────────────────────
      // Dr. Smith (Cardiology)
      {
        patient: createdPatients[0]._id, doctor: createdDoctors[0]._id,
        appointmentDate: futureDate(1), appointmentTime: '09:00', duration: 30,
        status: 'confirmed', type: 'consultation',
        reason: 'Chest pain and shortness of breath during exercise',
        consultationFee: 150,
        notes: 'Patient reports intermittent chest tightness for two weeks.'
      },
      {
        patient: createdPatients[1]._id, doctor: createdDoctors[0]._id,
        appointmentDate: futureDate(1), appointmentTime: '10:30', duration: 30,
        status: 'pending', type: 'routine-checkup',
        reason: 'Annual cardiac health screening',
        consultationFee: 150
      },
      {
        patient: createdPatients[2]._id, doctor: createdDoctors[0]._id,
        appointmentDate: futureDate(2), appointmentTime: '11:00', duration: 45,
        status: 'pending', type: 'follow-up',
        reason: 'Hypertension medication review and BP check',
        consultationFee: 150
      },
      {
        patient: createdPatients[3]._id, doctor: createdDoctors[0]._id,
        appointmentDate: futureDate(3), appointmentTime: '14:00', duration: 30,
        status: 'confirmed', type: 'follow-up',
        reason: 'Atrial fibrillation follow-up — check anticoagulation levels',
        consultationFee: 150
      },
      {
        patient: createdPatients[9]._id, doctor: createdDoctors[0]._id,
        appointmentDate: futureDate(4), appointmentTime: '09:00', duration: 30,
        status: 'pending', type: 'consultation',
        reason: 'Elevated cholesterol — initial cardiology evaluation',
        consultationFee: 150
      },
      // Dr. Johnson (Neurology)
      {
        patient: createdPatients[0]._id, doctor: createdDoctors[1]._id,
        appointmentDate: futureDate(1), appointmentTime: '13:00', duration: 45,
        status: 'confirmed', type: 'follow-up',
        reason: 'Headache diary review and medication adjustment',
        consultationFee: 175
      },
      {
        patient: createdPatients[4]._id, doctor: createdDoctors[1]._id,
        appointmentDate: futureDate(2), appointmentTime: '10:00', duration: 45,
        status: 'confirmed', type: 'follow-up',
        reason: 'Migraine prophylaxis efficacy check',
        consultationFee: 175
      },
      {
        patient: createdPatients[8]._id, doctor: createdDoctors[1]._id,
        appointmentDate: futureDate(3), appointmentTime: '14:00', duration: 45,
        status: 'confirmed', type: 'follow-up',
        reason: 'Peripheral neuropathy follow-up and nerve conduction recheck',
        consultationFee: 175
      },
      {
        patient: createdPatients[1]._id, doctor: createdDoctors[1]._id,
        appointmentDate: futureDate(4), appointmentTime: '15:30', duration: 30,
        status: 'pending', type: 'consultation',
        reason: 'Difficulty sleeping and daytime fatigue',
        consultationFee: 175
      },
      // Dr. Brown (General Medicine)
      {
        patient: createdPatients[2]._id, doctor: createdDoctors[2]._id,
        appointmentDate: futureDate(2), appointmentTime: '09:00', duration: 30,
        status: 'confirmed', type: 'routine-checkup',
        reason: 'Routine wellness check and vaccination update',
        consultationFee: 125
      },
      {
        patient: createdPatients[0]._id, doctor: createdDoctors[2]._id,
        appointmentDate: futureDate(3), appointmentTime: '10:30', duration: 30,
        status: 'pending', type: 'consultation',
        reason: 'Persistent cough and mild fever for one week',
        consultationFee: 125
      },
      {
        patient: createdPatients[5]._id, doctor: createdDoctors[2]._id,
        appointmentDate: futureDate(4), appointmentTime: '08:30', duration: 30,
        status: 'pending', type: 'follow-up',
        reason: 'Diabetes quarterly follow-up and HbA1c recheck',
        consultationFee: 125
      },
      {
        patient: createdPatients[6]._id, doctor: createdDoctors[2]._id,
        appointmentDate: futureDate(5), appointmentTime: '11:00', duration: 30,
        status: 'pending', type: 'routine-checkup',
        reason: 'Tdap booster vaccination',
        consultationFee: 125
      },
      {
        patient: createdPatients[7]._id, doctor: createdDoctors[2]._id,
        appointmentDate: futureDate(6), appointmentTime: '14:00', duration: 30,
        status: 'confirmed', type: 'follow-up',
        reason: 'Post-bronchitis follow-up — persistent cough check',
        consultationFee: 125
      }
    ];

    const createdAppointments = [];
    for (const aptData of appointmentSeedData) {
      try {
        const appointment = new Appointment(aptData);
        await appointment.save();
        createdAppointments.push(appointment);
      } catch (err) {
        console.error(`  ⚠ Skipped appointment: ${err.message}`);
      }
    }
    console.log(`Created ${createdAppointments.length} sample appointments`);

    // ═══════════════════════════════════════════════════════════
    // MEDICAL RECORDS (24 total — all record types represented)
    // ═══════════════════════════════════════════════════════════
    const completedApts = createdAppointments.filter(a => a.status === 'completed');
    // completedApts indices match the order above:
    // [0]  Bob + Dr. Smith — Irregular heartbeat
    // [1]  Alice + Dr. Johnson — Tension headaches
    // [2]  Carol + Dr. Brown — Sore throat
    // [3]  David + Dr. Smith — Atrial fibrillation
    // [4]  Frank + Dr. Smith — Heart failure
    // [5]  Grace + Dr. Smith — Chest pain
    // [6]  Emma + Dr. Johnson — Migraine
    // [7]  Henry + Dr. Johnson — Carpal tunnel
    // [8]  Iris + Dr. Johnson — Peripheral neuropathy
    // [9]  David + Dr. Johnson — Neuropathic pain
    // [10] Henry + Dr. Brown — Bronchitis
    // [11] Iris + Dr. Brown — Annual wellness
    // [12] James + Dr. Brown — Gastroenteritis
    // [13] Emma + Dr. Brown — Flu vaccine
    // [14] Frank + Dr. Brown — Diabetes
    // [15] Grace + Dr. Brown — Allergies

    const medicalRecordSeedData = [

      // ═══════════════════════════════════════════════════════════
      // DR. JOHN SMITH — CARDIOLOGY (8 records)
      // ═══════════════════════════════════════════════════════════

      // 1. CONSULTATION — Bob Davis — Irregular Heartbeat
      {
        patient: createdPatients[1]._id, doctor: createdDoctors[0]._id,
        appointment: completedApts[0]?._id,
        recordType: 'consultation',
        title: 'Cardiac Consultation — Irregular Heartbeat Evaluation',
        description: 'Patient presented with intermittent palpitations and occasional dizziness. 12-lead EKG showed occasional PVCs with no sustained arrhythmia. Echocardiogram structurally normal.',
        vitalSigns: {
          bloodPressure: { systolic: 128, diastolic: 82 }, heartRate: 78,
          temperature: 98.4, weight: 82, height: 178, oxygenSaturation: 98
        },
        symptoms: ['Palpitations', 'Occasional dizziness', 'Mild anxiety', 'Fatigue after exercise'],
        diagnosis: ['Benign premature ventricular contractions', 'Mild anxiety-related symptoms'],
        treatment: 'Lifestyle modifications: reduce caffeine and alcohol. Regular moderate exercise 30 min/day. Stress management techniques.',
        medications: [
          { name: 'Magnesium Glycinate', dosage: '400mg', frequency: 'Once daily', duration: '3 months', instructions: 'Take with dinner.', prescribedDate: pastDate(3) }
        ],
        labResults: [
          { testName: '12-Lead EKG', result: 'Normal sinus rhythm with occasional PVCs', normalRange: 'Normal sinus rhythm 60-100 bpm', date: pastDate(3), labName: 'MediAccessHub Cardiology Lab' },
          { testName: 'Complete Blood Count', result: 'All values within normal limits', normalRange: 'WBC 4.5-11.0, RBC 4.7-6.1', date: pastDate(3), labName: 'MediAccessHub Central Lab' },
          { testName: 'Thyroid Panel', result: 'TSH 2.1 mIU/L — Normal', normalRange: 'TSH 0.4-4.0 mIU/L', date: pastDate(3), labName: 'MediAccessHub Central Lab' }
        ],
        followUpRequired: true, followUpDate: futureDate(90),
        followUpNotes: 'Repeat EKG if symptoms worsen. Consider Holter monitor if palpitations persist.',
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[0]._id, reviewedAt: pastDate(3)
      },

      // 2. DIAGNOSIS — Carol Miller — Hypertension Stage 1
      {
        patient: createdPatients[2]._id, doctor: createdDoctors[0]._id,
        recordType: 'diagnosis',
        title: 'Hypertension Screening — Stage 1 Hypertension Diagnosed',
        description: 'Office BP readings confirmed consistently elevated values (avg 142/92). No end-organ damage. Started on first-line antihypertensive with lifestyle counseling.',
        vitalSigns: {
          bloodPressure: { systolic: 142, diastolic: 92 }, heartRate: 80,
          temperature: 98.6, weight: 58, height: 162, oxygenSaturation: 98
        },
        symptoms: ['Occasional headaches', 'No chest pain', 'No visual changes'],
        diagnosis: ['Essential hypertension, Stage 1 (ICD-10: I10)', 'Elevated cardiovascular risk — family history positive'],
        treatment: 'Lisinopril initiated. DASH diet counseling. Sodium restriction <2300mg/day. Aerobic exercise 30 min x 5 days/week. Home BP monitoring.',
        medications: [
          { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily morning', duration: 'Ongoing', instructions: 'Rise slowly from sitting. Report persistent cough.', prescribedDate: pastDate(21) }
        ],
        labResults: [
          { testName: 'Basic Metabolic Panel', result: 'Cr 0.8, BUN 12, K 4.0, Na 139 — Normal', normalRange: 'Cr 0.6-1.2, K 3.5-5.0', date: pastDate(21), labName: 'MediAccessHub Central Lab' },
          { testName: 'EKG', result: 'Normal sinus rhythm. No LVH.', normalRange: 'Normal sinus rhythm', date: pastDate(21), labName: 'MediAccessHub Cardiology Lab' }
        ],
        followUpRequired: true, followUpDate: futureDate(7),
        followUpNotes: 'Review home BP log. Check renal function after 2 weeks on lisinopril.',
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[0]._id, reviewedAt: pastDate(21)
      },

      // 3. LAB-RESULT — Alice Williams — Cardiovascular Screening
      {
        patient: createdPatients[0]._id, doctor: createdDoctors[0]._id,
        recordType: 'lab-result',
        title: 'Annual Cardiovascular Screening — Lipid Panel',
        description: 'Routine cardiovascular risk assessment. Family history of heart disease. Fasting lipid panel shows borderline-high LDL. CMP within normal limits.',
        vitalSigns: {
          bloodPressure: { systolic: 120, diastolic: 76 }, heartRate: 68,
          temperature: 98.6, weight: 64, height: 165, oxygenSaturation: 99
        },
        symptoms: [],
        diagnosis: ['Borderline hyperlipidemia', 'Family history of coronary artery disease'],
        treatment: 'Mediterranean diet recommended. Increase aerobic exercise to 150 min/week. Recheck lipid panel in 6 months.',
        medications: [
          { name: 'Omega-3 Fish Oil', dosage: '1000mg', frequency: 'Once daily', duration: '6 months', instructions: 'Take with a meal.', prescribedDate: pastDate(30) }
        ],
        labResults: [
          { testName: 'Fasting Lipid Panel', result: 'TC: 218, LDL: 142, HDL: 56, TG: 110', normalRange: 'TC <200, LDL <130, HDL >40, TG <150', date: pastDate(30), labName: 'MediAccessHub Central Lab' },
          { testName: 'HbA1c', result: '5.4% — Normal', normalRange: '<5.7% Normal', date: pastDate(30), labName: 'MediAccessHub Central Lab' }
        ],
        followUpRequired: true, followUpDate: futureDate(150),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[0]._id, reviewedAt: pastDate(30)
      },

      // 4. CONSULTATION — David Chen — Atrial Fibrillation
      {
        patient: createdPatients[3]._id, doctor: createdDoctors[0]._id,
        appointment: completedApts[3]?._id,
        recordType: 'consultation',
        title: 'Cardiac Consultation — Paroxysmal Atrial Fibrillation',
        description: 'Patient referred for recurrent episodes of rapid heart rate and lightheadedness. Holter monitor confirmed paroxysmal AFib. Rate and rhythm control initiated with anticoagulation.',
        vitalSigns: {
          bloodPressure: { systolic: 138, diastolic: 86 }, heartRate: 92,
          temperature: 98.2, weight: 78, height: 172, oxygenSaturation: 97
        },
        symptoms: ['Rapid heartbeat episodes', 'Lightheadedness', 'Shortness of breath', 'Fatigue', 'Occasional chest discomfort'],
        diagnosis: ['Paroxysmal atrial fibrillation (ICD-10: I48.0)', 'Moderate stroke risk (CHA2DS2-VASc: 2)'],
        treatment: 'Rate control with Metoprolol. Anticoagulation with Eliquis to prevent thromboembolism. Echocardiogram scheduled. Cardiology follow-up in 4 weeks.',
        medications: [
          { name: 'Metoprolol Succinate', dosage: '25mg', frequency: 'Twice daily', duration: 'Ongoing', instructions: 'Take with food. Do not stop abruptly.', prescribedDate: pastDate(10) },
          { name: 'Apixaban (Eliquis)', dosage: '5mg', frequency: 'Twice daily', duration: 'Ongoing', instructions: 'Take at the same times daily. Report any unusual bleeding.', prescribedDate: pastDate(10) }
        ],
        labResults: [
          { testName: '24-Hour Holter Monitor', result: '3 episodes of AFib, longest 45 minutes. Max HR 156 bpm during AFib.', normalRange: 'Normal sinus rhythm throughout', date: pastDate(10), labName: 'MediAccessHub Cardiology Lab' },
          { testName: 'INR / Coagulation Panel', result: 'INR 1.0, PT 12.5s — Baseline before anticoagulation', normalRange: 'INR 0.8-1.2', date: pastDate(10), labName: 'MediAccessHub Central Lab' }
        ],
        followUpRequired: true, followUpDate: futureDate(20),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[0]._id, reviewedAt: pastDate(10)
      },

      // 5. DIAGNOSIS — Frank Garcia — Congestive Heart Failure
      {
        patient: createdPatients[5]._id, doctor: createdDoctors[0]._id,
        appointment: completedApts[4]?._id,
        recordType: 'diagnosis',
        title: 'New Diagnosis — Congestive Heart Failure Stage II',
        description: 'Patient with progressive exertional dyspnea and bilateral pedal edema. Echocardiogram shows reduced ejection fraction (40%). BNP markedly elevated. Initiated guideline-directed medical therapy.',
        vitalSigns: {
          bloodPressure: { systolic: 148, diastolic: 88 }, heartRate: 90,
          temperature: 98.0, weight: 95, height: 175, oxygenSaturation: 94
        },
        symptoms: ['Exertional dyspnea', 'Bilateral pedal edema', 'Orthopnea', 'Fatigue', 'Weight gain 4 lbs in 2 weeks'],
        diagnosis: ['Congestive heart failure, Stage II (NYHA Class II)', 'Reduced ejection fraction (HFrEF)', 'Secondary hypertension'],
        treatment: 'Loop diuretic for volume overload. ACE-inhibitor for afterload reduction. Low-sodium diet (<1500mg/day). Fluid restriction 2L/day. Daily weights.',
        medications: [
          { name: 'Furosemide', dosage: '40mg', frequency: 'Once daily morning', duration: 'Ongoing', instructions: 'Take in the morning. Weigh yourself daily.', prescribedDate: pastDate(14) },
          { name: 'Lisinopril', dosage: '20mg', frequency: 'Once daily', duration: 'Ongoing', instructions: 'Monitor for dizziness. Report persistent cough.', prescribedDate: pastDate(14) },
          { name: 'Carvedilol', dosage: '6.25mg', frequency: 'Twice daily', duration: 'Ongoing', instructions: 'Take with food. Titrate up as tolerated.', prescribedDate: pastDate(14) }
        ],
        labResults: [
          { testName: 'Echocardiogram', result: 'EF 40%, mild LV dilation, moderate mitral regurgitation', normalRange: 'EF 55-70%', date: pastDate(14), labName: 'MediAccessHub Imaging Center' },
          { testName: 'BNP (B-type Natriuretic Peptide)', result: '450 pg/mL — Elevated', normalRange: '<100 pg/mL', date: pastDate(14), labName: 'MediAccessHub Central Lab' },
          { testName: 'Chest X-Ray', result: 'Mild cardiomegaly. Small bilateral pleural effusions.', normalRange: 'Normal cardiac silhouette', date: pastDate(14), labName: 'MediAccessHub Imaging Center' }
        ],
        followUpRequired: true, followUpDate: futureDate(14),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[0]._id, reviewedAt: pastDate(14)
      },

      // 6. IMAGING — Grace Lee — Cardiac Stress Test & Echo
      {
        patient: createdPatients[6]._id, doctor: createdDoctors[0]._id,
        appointment: completedApts[5]?._id,
        recordType: 'imaging',
        title: 'Cardiac Imaging — Stress Echocardiogram',
        description: 'Patient underwent exercise stress echocardiogram for evaluation of exertional chest tightness. Exercise tolerance was adequate. No inducible wall motion abnormalities. Normal LV systolic function.',
        vitalSigns: {
          bloodPressure: { systolic: 124, diastolic: 78 }, heartRate: 72,
          temperature: 98.4, weight: 66, height: 168, oxygenSaturation: 99
        },
        symptoms: ['Exertional chest tightness', 'Resolved with rest'],
        diagnosis: ['Non-cardiac chest pain — musculoskeletal etiology likely', 'Normal stress echocardiogram'],
        treatment: 'Reassurance provided. Naproxen for musculoskeletal pain. Return if symptoms change or worsen.',
        medications: [
          { name: 'Naproxen', dosage: '500mg', frequency: 'Twice daily as needed', duration: '7 days', instructions: 'Take with food.', prescribedDate: pastDate(8) }
        ],
        labResults: [
          { testName: 'Stress Echocardiogram', result: 'Achieved 95% max HR. No wall motion abnormalities. EF 62%. No valvular pathology.', normalRange: 'EF 55-70%, no inducible ischemia', date: pastDate(8), labName: 'MediAccessHub Imaging Center' },
          { testName: 'Troponin I', result: '<0.01 ng/mL — Negative', normalRange: '<0.04 ng/mL', date: pastDate(8), labName: 'MediAccessHub Central Lab' }
        ],
        followUpRequired: false,
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[0]._id, reviewedAt: pastDate(8)
      },

      // 7. PRESCRIPTION — James Robinson — Statin Therapy
      {
        patient: createdPatients[9]._id, doctor: createdDoctors[0]._id,
        recordType: 'prescription',
        title: 'Prescription — Statin Therapy for Hyperlipidemia',
        description: 'Patient with significantly elevated LDL cholesterol (182 mg/dL) despite 6 months of lifestyle modifications. 10-year ASCVD risk score 12%. Initiating moderate-intensity statin therapy.',
        vitalSigns: {
          bloodPressure: { systolic: 132, diastolic: 84 }, heartRate: 76,
          temperature: 98.6, weight: 88, height: 180, oxygenSaturation: 98
        },
        symptoms: [],
        diagnosis: ['Primary hyperlipidemia (ICD-10: E78.0)', 'Intermediate ASCVD risk'],
        treatment: 'Moderate-intensity statin therapy initiated. Continue heart-healthy diet and regular exercise. Repeat lipid panel in 6-8 weeks.',
        medications: [
          { name: 'Atorvastatin (Lipitor)', dosage: '20mg', frequency: 'Once daily at bedtime', duration: 'Ongoing', instructions: 'Take at bedtime for best effect. Report muscle pain or weakness.', prescribedDate: pastDate(15) }
        ],
        labResults: [
          { testName: 'Fasting Lipid Panel', result: 'TC: 262, LDL: 182, HDL: 42, TG: 190', normalRange: 'TC <200, LDL <130, HDL >40, TG <150', date: pastDate(15), labName: 'MediAccessHub Central Lab' },
          { testName: 'Liver Function Tests', result: 'AST 28, ALT 32 — Baseline before statin', normalRange: 'AST 10-40, ALT 7-56', date: pastDate(15), labName: 'MediAccessHub Central Lab' }
        ],
        followUpRequired: true, followUpDate: futureDate(42),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[0]._id, reviewedAt: pastDate(15)
      },

      // 8. EMERGENCY — David Chen — Acute Chest Pain ER Visit
      {
        patient: createdPatients[3]._id, doctor: createdDoctors[0]._id,
        recordType: 'emergency',
        title: 'Emergency Assessment — Acute Chest Pain Rule-Out MI',
        description: 'Patient presented to ER with acute substernal chest pain radiating to left arm. Known AFib. Serial troponins negative x3. EKG showed no acute ST changes. Diagnosis: non-STEMI ruled out. Likely anxiety-exacerbated chest pain in setting of known cardiac history.',
        vitalSigns: {
          bloodPressure: { systolic: 158, diastolic: 94 }, heartRate: 108,
          temperature: 98.8, weight: 78, height: 172, oxygenSaturation: 96
        },
        symptoms: ['Acute substernal chest pain', 'Left arm radiation', 'Diaphoresis', 'Anxiety', 'Shortness of breath'],
        diagnosis: ['Non-STEMI ruled out', 'Anxiety-related chest pain', 'Known paroxysmal atrial fibrillation'],
        treatment: 'Serial troponins q6h x3 — all negative. Continuous cardiac monitoring 24h. Anxiolytic PRN. Discharged with cardiology follow-up in 48 hours.',
        medications: [
          { name: 'Aspirin', dosage: '325mg', frequency: 'Once (loading dose)', duration: 'Single dose', instructions: 'Administered in ER.', prescribedDate: pastDate(35) },
          { name: 'Lorazepam', dosage: '0.5mg', frequency: 'PRN anxiety', duration: 'ER visit only', instructions: 'For acute anxiety management.', prescribedDate: pastDate(35) }
        ],
        labResults: [
          { testName: 'Troponin I (Serial x3)', result: '<0.01, <0.01, <0.01 ng/mL — All Negative', normalRange: '<0.04 ng/mL', date: pastDate(35), labName: 'Hospital ER Lab' },
          { testName: 'EKG (12-Lead)', result: 'Sinus tachycardia 108 bpm. No ST elevation or depression. No new T-wave inversions.', normalRange: 'Normal sinus rhythm', date: pastDate(35), labName: 'Hospital ER' }
        ],
        followUpRequired: true, followUpDate: futureDate(3),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[0]._id, reviewedAt: pastDate(35)
      },

      // ═══════════════════════════════════════════════════════════
      // DR. SARAH JOHNSON — NEUROLOGY (8 records)
      // ═══════════════════════════════════════════════════════════

      // 9. CONSULTATION — Alice Williams — Tension Headaches
      {
        patient: createdPatients[0]._id, doctor: createdDoctors[1]._id,
        appointment: completedApts[1]?._id,
        recordType: 'consultation',
        title: 'Neurological Consultation — Chronic Tension-Type Headache',
        description: 'Chronic bilateral headaches for 6+ months, 4-5 days/week. Pressing/tightening quality. Neurological exam normal. MRI ordered. Amitriptyline started for prophylaxis.',
        vitalSigns: {
          bloodPressure: { systolic: 122, diastolic: 78 }, heartRate: 72,
          temperature: 98.6, weight: 64, height: 165, oxygenSaturation: 99
        },
        symptoms: ['Bilateral pressing headache', 'Neck tension', 'Difficulty concentrating', 'Mild light sensitivity', 'Disturbed sleep'],
        diagnosis: ['Chronic tension-type headache (ICHD-3 code 2.3)', 'Cervicogenic muscle tension'],
        treatment: 'Prophylactic amitriptyline. Physical therapy referral for cervical spine. Sleep hygiene counseling.',
        medications: [
          { name: 'Amitriptyline', dosage: '25mg', frequency: 'Once daily at bedtime', duration: '3 months', instructions: 'Take 1 hour before sleep. May cause drowsiness.', prescribedDate: pastDate(5) },
          { name: 'Ibuprofen', dosage: '400mg', frequency: 'PRN (max 3x daily)', duration: 'Do not exceed 10 days/month', instructions: 'Take with food for acute headache.', prescribedDate: pastDate(5) }
        ],
        labResults: [
          { testName: 'MRI Brain', result: 'PENDING — scheduled', normalRange: 'No intracranial pathology', date: pastDate(5), labName: 'MediAccessHub Imaging Center' },
          { testName: 'Neurological Exam', result: 'Cranial nerves II-XII intact. Motor 5/5. Reflexes 2+ symmetric.', normalRange: 'Normal', date: pastDate(5), labName: 'In-Office' }
        ],
        followUpRequired: true, followUpDate: futureDate(21),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[1]._id, reviewedAt: pastDate(5)
      },

      // 10. PRESCRIPTION — Bob Davis — Sleep Disorder
      {
        patient: createdPatients[1]._id, doctor: createdDoctors[1]._id,
        recordType: 'prescription',
        title: 'Sleep Disorder Assessment — Initial Prescription',
        description: 'Chronic insomnia with excessive daytime sleepiness. Sleep latency >45 min. Epworth score 14. No OSA symptoms. Sleep hygiene measures and melatonin trial initiated.',
        vitalSigns: {
          bloodPressure: { systolic: 130, diastolic: 84 }, heartRate: 74,
          temperature: 98.4, weight: 82, height: 178, oxygenSaturation: 97
        },
        symptoms: ['Difficulty falling asleep', 'Frequent awakenings', 'Daytime fatigue', 'Reduced concentration', 'Irritability'],
        diagnosis: ['Chronic insomnia disorder', 'Possible circadian rhythm disruption'],
        treatment: 'Sleep hygiene education. Consistent schedule, no screens 1h before bed. Melatonin trial. Polysomnography if no improvement in 4 weeks.',
        medications: [
          { name: 'Melatonin', dosage: '3mg', frequency: 'Once nightly', duration: '4 weeks', instructions: 'Take 30-60 min before bedtime.', prescribedDate: pastDate(14) }
        ],
        labResults: [
          { testName: 'Epworth Sleepiness Scale', result: 'Score: 14/24 — Moderate', normalRange: '0-10 Normal', date: pastDate(14), labName: 'In-Office' },
          { testName: 'TSH', result: '2.8 mIU/L — Normal', normalRange: '0.4-4.0 mIU/L', date: pastDate(14), labName: 'MediAccessHub Central Lab' }
        ],
        followUpRequired: true, followUpDate: futureDate(14),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[1]._id, reviewedAt: pastDate(14)
      },

      // 11. CONSULTATION — Emma Thompson — Migraine with Aura
      {
        patient: createdPatients[4]._id, doctor: createdDoctors[1]._id,
        appointment: completedApts[6]?._id,
        recordType: 'consultation',
        title: 'Neurological Consultation — Migraine with Visual Aura',
        description: 'Patient with 4-5 migraines per month preceded by visual aura (scintillating scotoma). Triggers: bright lights, hormonal changes, stress. Headache diary initiated. Prophylactic topiramate started.',
        vitalSigns: {
          bloodPressure: { systolic: 116, diastolic: 72 }, heartRate: 68,
          temperature: 98.6, weight: 58, height: 170, oxygenSaturation: 99
        },
        symptoms: ['Severe unilateral throbbing headache', 'Visual aura (zigzag lines)', 'Nausea', 'Photophobia', 'Phonophobia'],
        diagnosis: ['Migraine with aura (ICHD-3 code 1.2)', 'High frequency — qualifies for prophylaxis'],
        treatment: 'Acute: Sumatriptan at aura onset. Prophylaxis: Topiramate daily. Trigger avoidance. Headache diary for 4 weeks.',
        medications: [
          { name: 'Sumatriptan', dosage: '50mg', frequency: 'At migraine onset, max 2/day', duration: 'PRN', instructions: 'Take at first sign of aura. Do not exceed 200mg/day.', prescribedDate: pastDate(8) },
          { name: 'Topiramate', dosage: '25mg', frequency: 'Once daily', duration: '3 months', instructions: 'Titrate to 50mg after 2 weeks. Stay well hydrated.', prescribedDate: pastDate(8) }
        ],
        labResults: [
          { testName: 'Neurological Exam', result: 'Normal. No focal deficits. Fundoscopy normal.', normalRange: 'Normal', date: pastDate(8), labName: 'In-Office' }
        ],
        followUpRequired: true, followUpDate: futureDate(28),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[1]._id, reviewedAt: pastDate(8)
      },

      // 12. DIAGNOSIS — Henry Wilson — Carpal Tunnel Syndrome
      {
        patient: createdPatients[7]._id, doctor: createdDoctors[1]._id,
        appointment: completedApts[7]?._id,
        recordType: 'diagnosis',
        title: 'New Diagnosis — Bilateral Carpal Tunnel Syndrome',
        description: 'Bilateral hand numbness and tingling worse at night and with keyboard use. Positive Phalen and Tinel signs bilaterally. NCV confirmed moderate bilateral CTS.',
        vitalSigns: {
          bloodPressure: { systolic: 126, diastolic: 80 }, heartRate: 70,
          temperature: 98.6, weight: 84, height: 182, oxygenSaturation: 99
        },
        symptoms: ['Bilateral hand numbness', 'Tingling in thumb, index, middle fingers', 'Night awakening from symptoms', 'Grip weakness', 'Dropping objects'],
        diagnosis: ['Bilateral carpal tunnel syndrome, moderate (ICD-10: G56.00)', 'Occupational repetitive strain'],
        treatment: 'Wrist splints nightly. Gabapentin for neuropathic symptoms. Ergonomic workplace assessment. Surgical referral deferred pending conservative trial.',
        medications: [
          { name: 'Gabapentin', dosage: '300mg', frequency: 'Three times daily', duration: '8 weeks', instructions: 'May cause drowsiness. Increase gradually.', prescribedDate: pastDate(12) }
        ],
        labResults: [
          { testName: 'Nerve Conduction Velocity Study', result: 'Prolonged distal motor latency bilateral median nerves. Reduced sensory conduction velocity. Consistent with moderate CTS.', normalRange: 'DML <4.2ms, SCV >50 m/s', date: pastDate(12), labName: 'MediAccessHub Neurodiagnostics' }
        ],
        followUpRequired: true, followUpDate: futureDate(56),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[1]._id, reviewedAt: pastDate(12)
      },

      // 13. CONSULTATION — Iris Patel — Peripheral Neuropathy
      {
        patient: createdPatients[8]._id, doctor: createdDoctors[1]._id,
        appointment: completedApts[8]?._id,
        recordType: 'consultation',
        title: 'Neurological Consultation — Diabetic Peripheral Neuropathy',
        description: 'Progressive numbness and burning pain in bilateral feet over 6 months. Known Type 2 diabetes. EMG/NCV confirmed sensorimotor neuropathy. Gabapentin initiated for neuropathic pain.',
        vitalSigns: {
          bloodPressure: { systolic: 136, diastolic: 82 }, heartRate: 76,
          temperature: 98.4, weight: 72, height: 160, oxygenSaturation: 98
        },
        symptoms: ['Burning pain in both feet', 'Numbness in toes', 'Pins and needles sensation', 'Balance difficulty', 'Worsening at night'],
        diagnosis: ['Diabetic peripheral neuropathy (ICD-10: E11.42)', 'Length-dependent sensorimotor polyneuropathy'],
        treatment: 'Gabapentin for neuropathic pain. Optimize glycemic control with PCP. Foot care education. Fall prevention measures.',
        medications: [
          { name: 'Gabapentin', dosage: '300mg', frequency: 'Three times daily', duration: 'Ongoing', instructions: 'Titrate as tolerated. Report dizziness.', prescribedDate: pastDate(20) }
        ],
        labResults: [
          { testName: 'EMG / NCV', result: 'Reduced sural nerve amplitude bilaterally. Prolonged F-wave latency. Consistent with axonal sensorimotor neuropathy.', normalRange: 'Sural amplitude >6μV', date: pastDate(20), labName: 'MediAccessHub Neurodiagnostics' },
          { testName: 'HbA1c', result: '8.2% — Above target', normalRange: '<7.0% for diabetics', date: pastDate(20), labName: 'MediAccessHub Central Lab' }
        ],
        followUpRequired: true, followUpDate: futureDate(60),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[1]._id, reviewedAt: pastDate(20)
      },

      // 14. IMAGING — Emma Thompson — MRI Brain Review
      {
        patient: createdPatients[4]._id, doctor: createdDoctors[1]._id,
        recordType: 'imaging',
        title: 'Imaging Review — MRI Brain for Migraine Evaluation',
        description: 'MRI brain performed to rule out structural causes of migraine with aura. No intracranial pathology identified. No white matter lesions, mass, or vascular malformation.',
        vitalSigns: {
          bloodPressure: { systolic: 114, diastolic: 70 }, heartRate: 66,
          temperature: 98.6, weight: 58, height: 170, oxygenSaturation: 99
        },
        symptoms: [],
        diagnosis: ['Normal MRI brain', 'Migraine with aura — no secondary cause identified'],
        treatment: 'Continue current migraine prophylaxis (Topiramate). MRI findings reassuring — no structural etiology.',
        medications: [],
        labResults: [
          { testName: 'MRI Brain with and without Contrast', result: 'No intracranial mass, hemorrhage, or infarct. No white matter lesions. Normal ventricular size. No vascular malformation. Normal MRA.', normalRange: 'No pathology', date: pastDate(6), labName: 'MediAccessHub Imaging Center' }
        ],
        followUpRequired: false,
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[1]._id, reviewedAt: pastDate(6)
      },

      // 15. LAB-RESULT — Grace Lee — EEG for Suspected Seizures
      {
        patient: createdPatients[6]._id, doctor: createdDoctors[1]._id,
        recordType: 'lab-result',
        title: 'EEG Study — Evaluation for Suspected Seizure Activity',
        description: 'Patient reported two episodes of involuntary jerking movements with brief altered consciousness. Routine EEG performed. No epileptiform discharges identified. Normal background activity.',
        vitalSigns: {
          bloodPressure: { systolic: 122, diastolic: 76 }, heartRate: 74,
          temperature: 98.6, weight: 66, height: 168, oxygenSaturation: 99
        },
        symptoms: ['Involuntary jerking movements', 'Brief confusion episodes', 'Post-event fatigue'],
        diagnosis: ['Normal EEG — no epileptiform activity', 'Episodes likely non-epileptic (possible syncope or stress-related)'],
        treatment: 'Reassurance with normal EEG results. Sleep deprivation avoidance. Return if episodes recur — consider prolonged EEG monitoring.',
        medications: [],
        labResults: [
          { testName: 'Routine EEG (30 min)', result: 'Normal alpha rhythm 10 Hz posteriorly. No epileptiform discharges. Normal photic driving and hyperventilation responses.', normalRange: 'Normal background, no spikes/sharp waves', date: pastDate(18), labName: 'MediAccessHub Neurodiagnostics' }
        ],
        followUpRequired: true, followUpDate: futureDate(30),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[1]._id, reviewedAt: pastDate(18)
      },

      // 16. PRESCRIPTION — David Chen — Neuropathic Pain Rx
      {
        patient: createdPatients[3]._id, doctor: createdDoctors[1]._id,
        appointment: completedApts[9]?._id,
        recordType: 'prescription',
        title: 'Prescription — Neuropathic Pain Management (Lumbar Radiculopathy)',
        description: 'Persistent burning pain in lower back radiating to left leg. MRI shows L4-L5 disc herniation. Duloxetine initiated for neuropathic pain with physical therapy referral.',
        vitalSigns: {
          bloodPressure: { systolic: 134, diastolic: 84 }, heartRate: 78,
          temperature: 98.4, weight: 78, height: 172, oxygenSaturation: 98
        },
        symptoms: ['Lower back pain', 'Radiating left leg pain', 'Burning sensation', 'Numbness in left foot', 'Difficulty sitting for long periods'],
        diagnosis: ['Lumbar radiculopathy L4-L5', 'Neuropathic pain component', 'L4-L5 disc herniation'],
        treatment: 'Duloxetine for central and peripheral pain modulation. Physical therapy 2x/week for 6 weeks. Activity modification.',
        medications: [
          { name: 'Duloxetine (Cymbalta)', dosage: '60mg', frequency: 'Once daily', duration: '3 months', instructions: 'Take in the morning. Do not stop abruptly. Report mood changes.', prescribedDate: pastDate(18) },
          { name: 'Acetaminophen', dosage: '500mg', frequency: 'Every 6h PRN', duration: 'As needed', instructions: 'Do not exceed 3000mg/day.', prescribedDate: pastDate(18) }
        ],
        labResults: [
          { testName: 'MRI Lumbar Spine', result: 'L4-L5 posterolateral disc herniation with left L5 nerve root compression. No cauda equina compromise.', normalRange: 'Normal disc height and signal', date: pastDate(18), labName: 'MediAccessHub Imaging Center' }
        ],
        followUpRequired: true, followUpDate: futureDate(42),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[1]._id, reviewedAt: pastDate(18)
      },

      // ═══════════════════════════════════════════════════════════
      // DR. MICHAEL BROWN — GENERAL MEDICINE (8 records)
      // ═══════════════════════════════════════════════════════════

      // 17. CONSULTATION — Carol Miller — Pharyngitis
      {
        patient: createdPatients[2]._id, doctor: createdDoctors[2]._id,
        appointment: completedApts[2]?._id,
        recordType: 'consultation',
        title: 'Acute Care Visit — Pharyngitis with Otitis Media',
        description: 'Severe sore throat 3 days, bilateral ear pain, low-grade fever. Rapid strep positive. Bilateral TM erythematous. Group A Strep pharyngitis and acute bilateral otitis media diagnosed.',
        vitalSigns: {
          bloodPressure: { systolic: 118, diastolic: 74 }, heartRate: 88,
          temperature: 100.2, weight: 58, height: 162, oxygenSaturation: 98
        },
        symptoms: ['Severe sore throat', 'Bilateral ear pain', 'Low-grade fever', 'Difficulty swallowing', 'Swollen lymph nodes'],
        diagnosis: ['Group A Streptococcal pharyngitis', 'Acute bilateral otitis media'],
        treatment: 'Antibiotics for GAS and OM. Symptomatic relief with ibuprofen. Salt-water gargle. Hydration and rest.',
        medications: [
          { name: 'Amoxicillin', dosage: '500mg', frequency: 'Three times daily', duration: '10 days', instructions: 'Complete full course.', prescribedDate: pastDate(7) },
          { name: 'Ibuprofen', dosage: '400mg', frequency: 'Every 6-8h PRN', duration: '5-7 days', instructions: 'Take with food.', prescribedDate: pastDate(7) }
        ],
        labResults: [
          { testName: 'Rapid Strep Test', result: 'POSITIVE for Group A Streptococcus', normalRange: 'Negative', date: pastDate(7), labName: 'MediAccessHub Point-of-Care' },
          { testName: 'Otoscopic Exam', result: 'Bilateral TM erythema, decreased mobility. No perforation.', normalRange: 'Clear, pearly-gray TM', date: pastDate(7), labName: 'In-Office' }
        ],
        followUpRequired: true, followUpDate: futureDate(7),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[2]._id, reviewedAt: pastDate(7)
      },

      // 18. VACCINATION — Alice Williams — Flu Vaccine
      {
        patient: createdPatients[0]._id, doctor: createdDoctors[2]._id,
        recordType: 'vaccination',
        title: 'Seasonal Influenza Vaccination — 2025-2026',
        description: 'Annual influenza vaccination. No contraindications. Administered IM left deltoid. 15-minute observation — no adverse reaction.',
        vitalSigns: {
          bloodPressure: { systolic: 116, diastolic: 74 }, heartRate: 70,
          temperature: 98.4, weight: 64, height: 165, oxygenSaturation: 99
        },
        symptoms: [],
        diagnosis: ['Preventive care — Influenza vaccination'],
        treatment: 'Quadrivalent inactivated influenza vaccine 0.5mL IM left deltoid.',
        medications: [
          { name: 'Influenza Vaccine (Quadrivalent)', dosage: '0.5mL IM', frequency: 'Single dose', duration: 'Annual', instructions: 'Mild soreness expected 1-2 days.', prescribedDate: pastDate(45) }
        ],
        labResults: [],
        followUpRequired: false,
        status: 'finalized', accessLevel: 'public', reviewedBy: createdDoctors[2]._id, reviewedAt: pastDate(45)
      },

      // 19. DIAGNOSIS — Bob Davis — Allergic Dermatitis
      {
        patient: createdPatients[1]._id, doctor: createdDoctors[2]._id,
        recordType: 'diagnosis',
        title: 'New Diagnosis — Allergic Contact Dermatitis',
        description: 'Pruritic erythematous rash on bilateral forearms and hands, 5 days. New laundry detergent identified as trigger. Topical corticosteroid and antihistamine prescribed.',
        vitalSigns: {
          bloodPressure: { systolic: 126, diastolic: 80 }, heartRate: 72,
          temperature: 98.6, weight: 82, height: 178, oxygenSaturation: 98
        },
        symptoms: ['Itchy red rash on forearms/hands', 'Mild skin swelling', 'No blistering', 'Worsened with scratching'],
        diagnosis: ['Allergic contact dermatitis (ICD-10: L23.9)', 'Suspected detergent allergen'],
        treatment: 'Discontinue offending detergent. Topical corticosteroid. Cool compresses. Antihistamine for itch.',
        medications: [
          { name: 'Hydrocortisone Cream 1%', dosage: 'Thin layer', frequency: 'Twice daily', duration: '14 days', instructions: 'Apply to rash areas only.', prescribedDate: pastDate(10) },
          { name: 'Cetirizine', dosage: '10mg', frequency: 'Once daily', duration: '14 days', instructions: 'Take in evening.', prescribedDate: pastDate(10) }
        ],
        labResults: [],
        followUpRequired: true, followUpDate: futureDate(6),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[2]._id, reviewedAt: pastDate(10)
      },

      // 20. VACCINATION — Emma Thompson — COVID Booster
      {
        patient: createdPatients[4]._id, doctor: createdDoctors[2]._id,
        appointment: completedApts[13]?._id,
        recordType: 'vaccination',
        title: 'COVID-19 Booster Vaccination — Updated 2025 Formulation',
        description: 'Patient received updated COVID-19 bivalent booster. No contraindications. No prior adverse vaccine reactions. Administered IM right deltoid. Observed 15 min — no reaction.',
        vitalSigns: {
          bloodPressure: { systolic: 112, diastolic: 70 }, heartRate: 66,
          temperature: 98.4, weight: 58, height: 170, oxygenSaturation: 99
        },
        symptoms: [],
        diagnosis: ['Preventive care — COVID-19 booster vaccination'],
        treatment: 'Updated bivalent COVID-19 vaccine 0.5mL IM right deltoid. Post-vaccination monitoring 15 minutes.',
        medications: [
          { name: 'COVID-19 Vaccine (Bivalent, Updated)', dosage: '0.5mL IM', frequency: 'Single dose', duration: 'As recommended', instructions: 'Arm soreness and mild fatigue normal for 1-2 days.', prescribedDate: pastDate(30) }
        ],
        labResults: [],
        followUpRequired: false,
        status: 'finalized', accessLevel: 'public', reviewedBy: createdDoctors[2]._id, reviewedAt: pastDate(30)
      },

      // 21. CONSULTATION — Henry Wilson — Acute Bronchitis
      {
        patient: createdPatients[7]._id, doctor: createdDoctors[2]._id,
        appointment: completedApts[10]?._id,
        recordType: 'consultation',
        title: 'Acute Care Visit — Viral Bronchitis',
        description: 'Productive cough 10 days with low-grade fever. Chest X-ray clear. No bacterial superinfection. Supportive care recommended.',
        vitalSigns: {
          bloodPressure: { systolic: 124, diastolic: 78 }, heartRate: 82,
          temperature: 99.4, weight: 84, height: 182, oxygenSaturation: 97
        },
        symptoms: ['Productive cough', 'Low-grade fever', 'Mild chest tightness', 'Fatigue', 'Rhinorrhea'],
        diagnosis: ['Acute bronchitis, viral etiology (ICD-10: J20.9)'],
        treatment: 'Supportive care: rest, hydration, cough suppressant PRN. Return if symptoms worsen or fever >101°F.',
        medications: [
          { name: 'Benzonatate', dosage: '100mg', frequency: 'Three times daily PRN', duration: '7 days', instructions: 'Swallow whole. Do not chew.', prescribedDate: pastDate(6) },
          { name: 'Guaifenesin', dosage: '600mg', frequency: 'Every 12 hours', duration: '7 days', instructions: 'Drink plenty of water.', prescribedDate: pastDate(6) }
        ],
        labResults: [
          { testName: 'Chest X-Ray PA/Lateral', result: 'Clear lung fields. No infiltrate. No effusion. Normal cardiac silhouette.', normalRange: 'Clear lungs, normal heart', date: pastDate(6), labName: 'MediAccessHub Imaging Center' }
        ],
        followUpRequired: false,
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[2]._id, reviewedAt: pastDate(6)
      },

      // 22. PRESCRIPTION — Frank Garcia — Diabetes Management
      {
        patient: createdPatients[5]._id, doctor: createdDoctors[2]._id,
        appointment: completedApts[14]?._id,
        recordType: 'prescription',
        title: 'Diabetes Management — Medication Adjustment',
        description: 'Quarterly diabetes follow-up. HbA1c 7.9% — above target of <7%. Metformin increased and Glipizide added. Dietary counseling reinforced.',
        vitalSigns: {
          bloodPressure: { systolic: 140, diastolic: 86 }, heartRate: 78,
          temperature: 98.6, weight: 95, height: 175, oxygenSaturation: 97
        },
        symptoms: ['Increased thirst', 'Frequent urination', 'Fatigue', 'Blurred vision occasionally'],
        diagnosis: ['Type 2 diabetes mellitus — suboptimal control (ICD-10: E11.65)', 'Hypertension — coexisting'],
        treatment: 'Increase Metformin. Add Glipizide. Reinforce carb counting and portion control. Refer to diabetes educator. Recheck HbA1c in 3 months.',
        medications: [
          { name: 'Metformin', dosage: '1000mg', frequency: 'Twice daily with meals', duration: 'Ongoing', instructions: 'Take with food to reduce GI side effects.', prescribedDate: pastDate(16) },
          { name: 'Glipizide', dosage: '5mg', frequency: 'Once daily before breakfast', duration: 'Ongoing', instructions: 'Take 30 min before first meal. Monitor for low blood sugar.', prescribedDate: pastDate(16) }
        ],
        labResults: [
          { testName: 'HbA1c', result: '7.9% — Above target', normalRange: '<7.0% for diabetics', date: pastDate(16), labName: 'MediAccessHub Central Lab' },
          { testName: 'Fasting Blood Glucose', result: '168 mg/dL — Elevated', normalRange: '70-100 mg/dL', date: pastDate(16), labName: 'MediAccessHub Central Lab' },
          { testName: 'Comprehensive Metabolic Panel', result: 'Cr 1.0, BUN 18, K 4.4, eGFR 78 — Mild renal impairment', normalRange: 'eGFR >90', date: pastDate(16), labName: 'MediAccessHub Central Lab' }
        ],
        followUpRequired: true, followUpDate: futureDate(90),
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[2]._id, reviewedAt: pastDate(16)
      },

      // 23. LAB-RESULT — Iris Patel — Annual Wellness Blood Panel
      {
        patient: createdPatients[8]._id, doctor: createdDoctors[2]._id,
        appointment: completedApts[11]?._id,
        recordType: 'lab-result',
        title: 'Annual Wellness — Comprehensive Blood Panel Results',
        description: 'Annual wellness labs for patient with Type 2 diabetes. HbA1c improved to 6.8%. Lipid panel acceptable on current statin. Renal function stable.',
        vitalSigns: {
          bloodPressure: { systolic: 130, diastolic: 80 }, heartRate: 72,
          temperature: 98.6, weight: 72, height: 160, oxygenSaturation: 98
        },
        symptoms: [],
        diagnosis: ['Type 2 diabetes — controlled', 'Hyperlipidemia — on statin', 'Annual wellness screening complete'],
        treatment: 'Continue current medications. Maintain diet and exercise. Age-appropriate cancer screenings up to date. Next annual wellness in 12 months.',
        medications: [],
        labResults: [
          { testName: 'HbA1c', result: '6.8% — At target', normalRange: '<7.0% for diabetics', date: pastDate(25), labName: 'MediAccessHub Central Lab' },
          { testName: 'Fasting Lipid Panel', result: 'TC: 195, LDL: 108, HDL: 52, TG: 145 — Acceptable on statin', normalRange: 'LDL <130 on therapy', date: pastDate(25), labName: 'MediAccessHub Central Lab' },
          { testName: 'CBC', result: 'WBC 6.2, Hgb 13.5, Plt 245 — Normal', normalRange: 'WBC 4.5-11, Hgb 12-16', date: pastDate(25), labName: 'MediAccessHub Central Lab' },
          { testName: 'TSH', result: '3.1 mIU/L — Normal', normalRange: '0.4-4.0', date: pastDate(25), labName: 'MediAccessHub Central Lab' }
        ],
        followUpRequired: false,
        status: 'finalized', accessLevel: 'restricted', reviewedBy: createdDoctors[2]._id, reviewedAt: pastDate(25)
      },

      // 24. VACCINATION — Grace Lee — Tdap Booster
      {
        patient: createdPatients[6]._id, doctor: createdDoctors[2]._id,
        recordType: 'vaccination',
        title: 'Tdap Booster Vaccination — 10-Year Update',
        description: 'Patient due for Tdap booster (last dose >10 years ago). No contraindications. Administered IM right deltoid. Observed 15 min — no adverse reaction.',
        vitalSigns: {
          bloodPressure: { systolic: 120, diastolic: 76 }, heartRate: 72,
          temperature: 98.4, weight: 66, height: 168, oxygenSaturation: 99
        },
        symptoms: [],
        diagnosis: ['Preventive care — Tdap booster vaccination'],
        treatment: 'Tdap vaccine 0.5mL IM right deltoid. Standard post-vaccination observation.',
        medications: [
          { name: 'Tdap Vaccine (Boostrix)', dosage: '0.5mL IM', frequency: 'Single dose', duration: 'Every 10 years', instructions: 'Arm soreness normal for 1-3 days. Take acetaminophen if needed.', prescribedDate: pastDate(40) }
        ],
        labResults: [],
        followUpRequired: false,
        status: 'finalized', accessLevel: 'public', reviewedBy: createdDoctors[2]._id, reviewedAt: pastDate(40)
      }
    ];

    let recordCount = 0;
    for (const recData of medicalRecordSeedData) {
      try {
        const record = new MedicalRecord(recData);
        await record.save();
        recordCount++;
      } catch (err) {
        console.error(`  ⚠ Skipped medical record: ${err.message}`);
      }
    }
    console.log(`Created ${recordCount} sample medical records`);

    // ═══════════════════════════════════════════════════════════
    // SCHEDULES (doctor availability) — same as before
    // ═══════════════════════════════════════════════════════════
    const generateTimeSlots = (startHH, startMM, endHH, endMM, slotMinutes, appointmentType = 'consultation') => {
      const slots = [];
      let h = startHH, m = startMM;
      while (h < endHH || (h === endHH && m < endMM)) {
        const sh = String(h).padStart(2, '0');
        const sm = String(m).padStart(2, '0');
        let eh = h, em = m + slotMinutes;
        if (em >= 60) { eh += Math.floor(em / 60); em = em % 60; }
        if (eh > endHH || (eh === endHH && em > endMM)) break;
        const ehStr = String(eh).padStart(2, '0');
        const emStr = String(em).padStart(2, '0');
        slots.push({
          startTime: `${sh}:${sm}`, endTime: `${ehStr}:${emStr}`,
          isAvailable: true, appointmentType, maxPatients: 1, currentPatients: 0
        });
        h = eh; m = em;
      }
      return slots;
    };

    const scheduleSeedData = [
      // Dr. John Smith (Cardiology) — 5 days
      {
        doctor: createdDoctors[0]._id, date: futureDate(1), isWorkingDay: true,
        workingHours: { start: '09:00', end: '17:00' }, appointmentDuration: 30, consultationFee: 150,
        timeSlots: [...generateTimeSlots(9, 0, 12, 0, 30), ...generateTimeSlots(13, 0, 17, 0, 30)],
        breakTime: [{ startTime: '12:00', endTime: '13:00', reason: 'Lunch break' }],
        notes: 'Regular cardiology clinic day. ECG and echo available on-site.', status: 'active', createdBy: createdDoctors[0]._id
      },
      {
        doctor: createdDoctors[0]._id, date: futureDate(2), isWorkingDay: true,
        workingHours: { start: '09:00', end: '17:00' }, appointmentDuration: 30, consultationFee: 150,
        timeSlots: [...generateTimeSlots(9, 0, 12, 0, 30), ...generateTimeSlots(13, 0, 17, 0, 30)],
        breakTime: [{ startTime: '12:00', endTime: '13:00', reason: 'Lunch break' }],
        notes: 'Stress test appointments available in afternoon.', status: 'active', createdBy: createdDoctors[0]._id
      },
      {
        doctor: createdDoctors[0]._id, date: futureDate(3), isWorkingDay: true,
        workingHours: { start: '09:00', end: '13:00' }, appointmentDuration: 30, consultationFee: 150,
        timeSlots: generateTimeSlots(9, 0, 13, 0, 30),
        breakTime: [], notes: 'Half-day clinic — morning only.', status: 'active', createdBy: createdDoctors[0]._id
      },
      {
        doctor: createdDoctors[0]._id, date: futureDate(5), isWorkingDay: true,
        workingHours: { start: '09:00', end: '17:00' }, appointmentDuration: 30, consultationFee: 150,
        timeSlots: [...generateTimeSlots(9, 0, 12, 0, 30), ...generateTimeSlots(13, 0, 17, 0, 30)],
        breakTime: [{ startTime: '12:00', endTime: '13:00', reason: 'Lunch break' }],
        notes: 'Follow-up clinic. Priority for post-procedure patients.', status: 'active', createdBy: createdDoctors[0]._id
      },
      {
        doctor: createdDoctors[0]._id, date: futureDate(8), isWorkingDay: true,
        workingHours: { start: '10:00', end: '16:00' }, appointmentDuration: 30, consultationFee: 150,
        timeSlots: [...generateTimeSlots(10, 0, 12, 30, 30), ...generateTimeSlots(13, 30, 16, 0, 30)],
        breakTime: [{ startTime: '12:30', endTime: '13:30', reason: 'Lunch break' }],
        notes: 'Late-start clinic. Echo review appointments.', status: 'active', createdBy: createdDoctors[0]._id
      },
      // Dr. Sarah Johnson (Neurology) — 5 days
      {
        doctor: createdDoctors[1]._id, date: futureDate(1), isWorkingDay: true,
        workingHours: { start: '10:00', end: '18:00' }, appointmentDuration: 45, consultationFee: 175,
        timeSlots: [...generateTimeSlots(10, 0, 13, 0, 45), ...generateTimeSlots(14, 0, 18, 0, 45)],
        breakTime: [{ startTime: '13:00', endTime: '14:00', reason: 'Lunch break' }],
        notes: 'General neurology clinic. EEG available by request.', status: 'active', createdBy: createdDoctors[1]._id
      },
      {
        doctor: createdDoctors[1]._id, date: futureDate(3), isWorkingDay: true,
        workingHours: { start: '10:00', end: '18:00' }, appointmentDuration: 45, consultationFee: 175,
        timeSlots: [...generateTimeSlots(10, 0, 13, 0, 45), ...generateTimeSlots(14, 0, 18, 0, 45)],
        breakTime: [{ startTime: '13:00', endTime: '14:00', reason: 'Lunch break' }],
        notes: 'Headache and migraine specialty clinic.', status: 'active', createdBy: createdDoctors[1]._id
      },
      {
        doctor: createdDoctors[1]._id, date: futureDate(4), isWorkingDay: true,
        workingHours: { start: '10:00', end: '15:00' }, appointmentDuration: 45, consultationFee: 175,
        timeSlots: [...generateTimeSlots(10, 0, 12, 30, 45), ...generateTimeSlots(13, 30, 15, 0, 45)],
        breakTime: [{ startTime: '12:30', endTime: '13:30', reason: 'Lunch break' }],
        notes: 'Short clinic — sleep disorder follow-ups.', status: 'active', createdBy: createdDoctors[1]._id
      },
      {
        doctor: createdDoctors[1]._id, date: futureDate(7), isWorkingDay: true,
        workingHours: { start: '10:00', end: '18:00' }, appointmentDuration: 45, consultationFee: 175,
        timeSlots: [...generateTimeSlots(10, 0, 13, 0, 45), ...generateTimeSlots(14, 0, 18, 0, 45)],
        breakTime: [{ startTime: '13:00', endTime: '14:00', reason: 'Lunch break' }],
        notes: 'New patient consultations and MRI reviews.', status: 'active', createdBy: createdDoctors[1]._id
      },
      {
        doctor: createdDoctors[1]._id, date: futureDate(10), isWorkingDay: false,
        workingHours: { start: '10:00', end: '18:00' }, appointmentDuration: 45, consultationFee: 175,
        timeSlots: [], breakTime: [],
        notes: 'Attending neurology conference — not available.', status: 'inactive', createdBy: createdDoctors[1]._id
      },
      // Dr. Michael Brown (General Medicine) — 5 days
      {
        doctor: createdDoctors[2]._id, date: futureDate(1), isWorkingDay: true,
        workingHours: { start: '08:00', end: '15:00' }, appointmentDuration: 30, consultationFee: 125,
        timeSlots: [...generateTimeSlots(8, 0, 12, 0, 30), ...generateTimeSlots(12, 30, 15, 0, 30)],
        breakTime: [{ startTime: '12:00', endTime: '12:30', reason: 'Lunch break' }],
        notes: 'General medicine clinic. Walk-ins accepted.', status: 'active', createdBy: createdDoctors[2]._id
      },
      {
        doctor: createdDoctors[2]._id, date: futureDate(2), isWorkingDay: true,
        workingHours: { start: '08:00', end: '15:00' }, appointmentDuration: 30, consultationFee: 125,
        timeSlots: [...generateTimeSlots(8, 0, 12, 0, 30), ...generateTimeSlots(12, 30, 15, 0, 30)],
        breakTime: [{ startTime: '12:00', endTime: '12:30', reason: 'Lunch break' }],
        notes: 'Wellness check and vaccination day.', status: 'active', createdBy: createdDoctors[2]._id
      },
      {
        doctor: createdDoctors[2]._id, date: futureDate(3), isWorkingDay: true,
        workingHours: { start: '08:00', end: '15:00' }, appointmentDuration: 30, consultationFee: 125,
        timeSlots: [...generateTimeSlots(8, 0, 12, 0, 30), ...generateTimeSlots(12, 30, 15, 0, 30)],
        breakTime: [{ startTime: '12:00', endTime: '12:30', reason: 'Lunch break' }],
        notes: 'Allergy follow-up and general consultations.', status: 'active', createdBy: createdDoctors[2]._id
      },
      {
        doctor: createdDoctors[2]._id, date: futureDate(6), isWorkingDay: true,
        workingHours: { start: '08:00', end: '15:00' }, appointmentDuration: 30, consultationFee: 125,
        timeSlots: [...generateTimeSlots(8, 0, 12, 0, 30), ...generateTimeSlots(12, 30, 15, 0, 30)],
        breakTime: [{ startTime: '12:00', endTime: '12:30', reason: 'Lunch break' }],
        notes: 'Follow-up and chronic care management.', status: 'active', createdBy: createdDoctors[2]._id
      },
      {
        doctor: createdDoctors[2]._id, date: futureDate(7), isWorkingDay: true,
        workingHours: { start: '09:00', end: '13:00' }, appointmentDuration: 30, consultationFee: 125,
        timeSlots: generateTimeSlots(9, 0, 13, 0, 30),
        breakTime: [], notes: 'Saturday morning clinic — urgent and walk-in.', status: 'active', createdBy: createdDoctors[2]._id
      }
    ];

    let scheduleCount = 0;
    for (const schData of scheduleSeedData) {
      try {
        const schedule = new Schedule(schData);
        await schedule.save();
        scheduleCount++;
      } catch (err) {
        console.error(`  ⚠ Skipped schedule: ${err.message}`);
      }
    }
    console.log(`Created ${scheduleCount} sample schedules`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('Admin:      admin@example.com / adminpass123');
    console.log('Doctor 1:   doctor1@example.com / doctorpass123  (Cardiology)');
    console.log('Doctor 2:   doctor2@example.com / doctorpass123  (Neurology)');
    console.log('Doctor 3:   doctor3@example.com / doctorpass123  (General Medicine)');
    console.log('Patient 1:  patient1@example.com / patientpass123  (Alice Williams)');
    console.log('Patient 2:  patient2@example.com / patientpass123  (Bob Davis)');
    console.log('Patient 3:  patient3@example.com / patientpass123  (Carol Miller)');
    console.log('Patient 4:  patient4@example.com / patientpass123  (David Chen)');
    console.log('Patient 5:  patient5@example.com / patientpass123  (Emma Thompson)');
    console.log('Patient 6:  patient6@example.com / patientpass123  (Frank Garcia)');
    console.log('Patient 7:  patient7@example.com / patientpass123  (Grace Lee)');
    console.log('Patient 8:  patient8@example.com / patientpass123  (Henry Wilson)');
    console.log('Patient 9:  patient9@example.com / patientpass123  (Iris Patel)');
    console.log('Patient 10: patient10@example.com / patientpass123 (James Robinson)');
    console.log(`\n📅 Appointments: ${createdAppointments.length}`);
    console.log(`📋 Medical Records: ${recordCount}`);
    console.log(`🕐 Schedules: ${scheduleCount}`);

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    mongoose.connection.close();
  }
};

seedDatabase();
