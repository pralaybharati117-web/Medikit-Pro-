import React, { useState, useEffect } from 'react';
import { PatientRecord, Hospital } from '../types';
import { X, Save, Calendar, User, Phone, FileText, Activity } from 'lucide-react';

interface EditPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (record: PatientRecord) => void;
  initialData?: PatientRecord | null;
  hospitalId: string;
  hospitals: Hospital[]; // To allow moving patients or just display context
}

export const EditPatientModal: React.FC<EditPatientModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  hospitalId,
  hospitals
}) => {
  const [formData, setFormData] = useState<Partial<PatientRecord>>({});

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({ ...initialData });
      } else {
        setFormData({
            visitDate: new Date().toISOString().split('T')[0],
            hospitalId: hospitalId
        });
      }
    }
  }, [isOpen, initialData, hospitalId]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Basic validation
    if (!formData.patientName || !formData.visitDate) return;

    onSave({
      id: formData.id || '', // ID handled by parent if empty
      hospitalId: formData.hospitalId || hospitalId,
      patientName: formData.patientName || '',
      phoneNumber: formData.phoneNumber || '',
      visitDate: formData.visitDate || '',
      diagnosis: formData.diagnosis || '',
      clinicalFindings: formData.clinicalFindings || '',
      nextVisitDate: formData.nextVisitDate || '',
      comments: formData.comments || '',
      createdAt: formData.createdAt || Date.now()
    });
    onClose();
  };

  const currentHospitalName = hospitals.find(h => h.id === (formData.hospitalId || hospitalId))?.name || 'Unknown Hospital';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
            <div>
                <h2 className="text-xl font-bold text-slate-800">
                    {initialData ? 'Edit Patient Record' : 'New Patient Record'}
                </h2>
                <p className="text-sm text-slate-500 mt-1">Hospital: <span className="font-medium text-slate-700">{currentHospitalName}</span></p>
            </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6 flex-1">
          
          {/* Personal Info Group */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <User size={14} /> Patient Name
              </label>
              <input
                required
                type="text"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="John Doe"
                value={formData.patientName || ''}
                onChange={e => setFormData({ ...formData, patientName: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Phone size={14} /> Phone Number
              </label>
              <input
                type="tel"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="+1 234 567 8900"
                value={formData.phoneNumber || ''}
                onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
              />
            </div>
          </div>

          {/* Dates Group */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Calendar size={14} /> Visit Date
              </label>
              <input
                required
                type="date"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                value={formData.visitDate || ''}
                onChange={e => setFormData({ ...formData, visitDate: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Calendar size={14} /> Next Follow-up
              </label>
              <input
                type="date"
                className="w-full px-4 py-2 bg-amber-50 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all text-amber-900"
                value={formData.nextVisitDate || ''}
                onChange={e => setFormData({ ...formData, nextVisitDate: e.target.value })}
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Clinical Info */}
          <div className="space-y-4">
             <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  <Activity size={14} /> Diagnosis
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder="e.g. Type 2 Diabetes"
                  value={formData.diagnosis || ''}
                  onChange={e => setFormData({ ...formData, diagnosis: e.target.value })}
                />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <FileText size={14} /> Clinical Findings
              </label>
              <textarea
                rows={3}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                placeholder="Key symptoms, vitals, etc."
                value={formData.clinicalFindings || ''}
                onChange={e => setFormData({ ...formData, clinicalFindings: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <FileText size={14} /> Doctor's Comments / Instructions
              </label>
              <textarea
                rows={3}
                className="w-full px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                placeholder="Instructions for patient..."
                value={formData.comments || ''}
                onChange={e => setFormData({ ...formData, comments: e.target.value })}
              />
            </div>
          </div>

        </form>

        <div className="p-6 border-t border-slate-100 bg-slate-50 rounded-b-xl flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2 rounded-lg text-slate-600 hover:bg-slate-200 transition-colors font-medium">
            Cancel
          </button>
          <button onClick={handleSubmit} className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all font-medium flex items-center gap-2">
            <Save size={18} /> Save Record
          </button>
        </div>
      </div>
    </div>
  );
};