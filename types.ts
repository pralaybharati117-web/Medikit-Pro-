export interface Hospital {
  id: string;
  name: string;
  location?: string;
  color?: string; // For UI identification
}

export interface PatientRecord {
  id: string;
  hospitalId: string;
  patientName: string;
  phoneNumber: string;
  visitDate: string; // ISO Date string YYYY-MM-DD
  diagnosis: string;
  clinicalFindings: string;
  nextVisitDate: string; // ISO Date string YYYY-MM-DD
  comments: string;
  createdAt: number;
}

export type SortField = 'visitDate' | 'patientName' | 'nextVisitDate';
export type SortOrder = 'asc' | 'desc';

export interface FilterState {
  hospitalId: string | 'all';
  searchQuery: string; // Searches name or phone
  dateFrom?: string;
  dateTo?: string;
}