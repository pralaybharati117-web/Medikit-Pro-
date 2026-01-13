import { Hospital, PatientRecord } from '../types';

const HOSPITALS_KEY = 'meditrack_hospitals';
const PATIENTS_KEY = 'meditrack_patients';

// Helper to generate IDs
export const generateId = (): string => Math.random().toString(36).substring(2, 9);

export const getHospitals = (): Hospital[] => {
  const stored = localStorage.getItem(HOSPITALS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveHospital = (hospital: Hospital): void => {
  const hospitals = getHospitals();
  // Check if update or create
  const index = hospitals.findIndex(h => h.id === hospital.id);
  if (index >= 0) {
    hospitals[index] = hospital;
  } else {
    hospitals.push(hospital);
  }
  localStorage.setItem(HOSPITALS_KEY, JSON.stringify(hospitals));
};

export const deleteHospital = (id: string): void => {
  const hospitals = getHospitals();
  const filtered = hospitals.filter(h => h.id !== id);
  localStorage.setItem(HOSPITALS_KEY, JSON.stringify(filtered));
  
  // Also cleanup patients
  const patients = getPatients();
  const remainingPatients = patients.filter(p => p.hospitalId !== id);
  localStorage.setItem(PATIENTS_KEY, JSON.stringify(remainingPatients));
};

export const getPatients = (): PatientRecord[] => {
  const stored = localStorage.getItem(PATIENTS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const savePatient = (patient: PatientRecord): void => {
  const patients = getPatients();
  const index = patients.findIndex(p => p.id === patient.id);
  if (index >= 0) {
    patients[index] = patient;
  } else {
    patients.push(patient);
  }
  localStorage.setItem(PATIENTS_KEY, JSON.stringify(patients));
};

export const deletePatient = (id: string): void => {
  const patients = getPatients();
  const filtered = patients.filter(p => p.id !== id);
  localStorage.setItem(PATIENTS_KEY, JSON.stringify(filtered));
};

// Seed initial data if empty
export const seedInitialData = (): void => {
  if (getHospitals().length === 0) {
    const cityHospitalId = generateId();
    const clinicId = generateId();
    
    saveHospital({ id: cityHospitalId, name: 'City General Hospital', location: 'Downtown', color: 'bg-blue-500' });
    saveHospital({ id: clinicId, name: 'Sunshine Clinic', location: 'Westside', color: 'bg-amber-500' });
  }
};