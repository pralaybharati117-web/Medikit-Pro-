import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Calendar as CalendarIcon, Filter, Settings, Building2, UserPlus, Sparkles, Loader2, Menu, Phone, Edit2 } from 'lucide-react';
import { Hospital, PatientRecord, FilterState, SortField, SortOrder } from './types';
import * as db from './services/storageService';
import * as gemini from './services/geminiService';
import { EditPatientModal } from './components/EditPatientModal';
import { EditHospitalModal } from './components/EditHospitalModal';

const App: React.FC = () => {
  // --- State ---
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  
  // UI State
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('all');
  const [filters, setFilters] = useState<FilterState>({ hospitalId: 'all', searchQuery: '' });
  const [sortConfig, setSortConfig] = useState<{ field: SortField, order: SortOrder }>({ field: 'visitDate', order: 'desc' });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<PatientRecord | null>(null);

  const [isHospitalModalOpen, setIsHospitalModalOpen] = useState(false);
  const [editingHospital, setEditingHospital] = useState<Hospital | null>(null);
  
  // Loading State
  const [isGenerating, setIsGenerating] = useState(false);

  // --- Effects ---
  useEffect(() => {
    db.seedInitialData();
    refreshData();
  }, []);

  const refreshData = () => {
    setHospitals(db.getHospitals());
    setPatients(db.getPatients());
  };

  // --- Handlers ---
  const handleCreateHospital = () => {
    setEditingHospital(null);
    setIsHospitalModalOpen(true);
  };

  const handleEditHospital = (hospital: Hospital, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingHospital(hospital);
    setIsHospitalModalOpen(true);
  };

  const handleSaveHospital = (hospital: Hospital) => {
    db.saveHospital(hospital);
    refreshData();
    setSelectedHospitalId(hospital.id);
  };

  const handleDeleteHospital = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(confirm("Delete this hospital and all its records?")) {
        db.deleteHospital(id);
        refreshData();
        if(selectedHospitalId === id) setSelectedHospitalId('all');
    }
  };

  const handleSavePatient = (record: PatientRecord) => {
    const newRecord = { ...record };
    if (!newRecord.id) {
        newRecord.id = db.generateId();
    }
    db.savePatient(newRecord);
    refreshData();
  };

  const handleDeletePatient = (id: string) => {
    if(confirm("Are you sure you want to delete this record?")) {
        db.deletePatient(id);
        refreshData();
    }
  };

  const handleGenerateData = async () => {
    if (selectedHospitalId === 'all') {
      alert("Please select a specific hospital to generate data for.");
      return;
    }
    
    setIsGenerating(true);
    const newRecords = await gemini.generateSampleData(selectedHospitalId, 5);
    
    if (newRecords.length > 0) {
      newRecords.forEach(r => db.savePatient(r));
      refreshData();
    } else {
        alert("Failed to generate data. Check if API Key is configured.");
    }
    setIsGenerating(false);
  };

  // --- Computed Data ---
  const filteredPatients = useMemo(() => {
    let result = [...patients];

    // Filter by Hospital
    if (selectedHospitalId !== 'all') {
      result = result.filter(p => p.hospitalId === selectedHospitalId);
    }

    // Filter by Search
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      result = result.filter(p => 
        p.patientName.toLowerCase().includes(q) || 
        p.phoneNumber.includes(q)
      );
    }

    // Sorting
    result.sort((a, b) => {
      let valA = a[sortConfig.field];
      let valB = b[sortConfig.field];
      
      // Handle Date Comparison
      if (sortConfig.field === 'visitDate' || sortConfig.field === 'nextVisitDate') {
         valA = valA || '0000-00-00';
         valB = valB || '0000-00-00';
      }

      if (valA < valB) return sortConfig.order === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.order === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [patients, selectedHospitalId, filters.searchQuery, sortConfig]);

  const toggleSort = (field: SortField) => {
    setSortConfig(prev => ({
      field,
      order: prev.field === field && prev.order === 'desc' ? 'asc' : 'desc'
    }));
  };

  const getHospitalName = (id: string) => hospitals.find(h => h.id === id)?.name || 'Unknown';

  return (
    <div className="flex h-full bg-slate-50 text-slate-900">
      
      {/* Sidebar */}
      <aside 
        className={`${isSidebarOpen ? 'w-64' : 'w-0'} bg-white border-r border-slate-200 flex flex-col transition-all duration-300 overflow-hidden relative z-20`}
      >
        <div className="p-4 border-b border-slate-100 flex items-center gap-2 min-w-64">
           <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">M</div>
           <h1 className="font-bold text-lg text-slate-800">MediTrack Pro</h1>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1 min-w-64">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 py-2">Hospitals</div>
          
          <button 
            onClick={() => setSelectedHospitalId('all')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${selectedHospitalId === 'all' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <Building2 size={18} />
            All Hospitals
          </button>

          {hospitals.map(hospital => (
            <div key={hospital.id} className="group relative flex items-center">
                <button 
                    onClick={() => setSelectedHospitalId(hospital.id)}
                    className={`flex-1 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${selectedHospitalId === hospital.id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                    <div className={`w-2 h-2 rounded-full ${hospital.color || 'bg-slate-400'}`}></div>
                    <span className="truncate">{hospital.name}</span>
                </button>
                <div className="absolute right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                        onClick={(e) => handleEditHospital(hospital, e)}
                        className="p-1 hover:bg-slate-100 hover:text-blue-600 rounded"
                        title="Edit Hospital"
                    >
                        <Edit2 size={12} />
                    </button>
                    <button 
                        onClick={(e) => handleDeleteHospital(hospital.id, e)}
                        className="p-1 hover:bg-red-50 hover:text-red-600 rounded"
                        title="Delete Hospital"
                    >
                        <span className="text-xs font-bold px-1">×</span>
                    </button>
                </div>
            </div>
          ))}
          
          <button 
            onClick={handleCreateHospital}
            className="w-full flex items-center gap-3 px-3 py-2 mt-2 text-sm text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-dashed border-slate-200 hover:border-blue-200 transition-all"
          >
            <Plus size={16} />
            Add Hospital
          </button>
        </div>
        
        <div className="p-4 border-t border-slate-100 min-w-64">
           <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
             <p className="text-xs text-slate-500 font-medium mb-1">Total Patients</p>
             <p className="text-2xl font-bold text-slate-800">{patients.length}</p>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500">
                <Menu size={20} />
            </button>
            <h2 className="text-xl font-bold text-slate-800">
              {selectedHospitalId === 'all' ? 'All Patients' : getHospitalName(selectedHospitalId)}
            </h2>
            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-xs font-medium border border-slate-200">
              {filteredPatients.length} records
            </span>
          </div>

          <div className="flex items-center gap-3">
             {selectedHospitalId !== 'all' && (
                 <button 
                    onClick={handleGenerateData}
                    disabled={isGenerating}
                    className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg transition-all disabled:opacity-50"
                 >
                    {isGenerating ? <Loader2 size={16} className="animate-spin"/> : <Sparkles size={16} />}
                    {isGenerating ? 'Generating...' : 'Fill Mock Data'}
                 </button>
             )}
            <button 
                onClick={() => {
                    setEditingPatient(null);
                    setIsEditModalOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg rounded-lg transition-all"
            >
              <UserPlus size={18} />
              <span className="hidden sm:inline">Add Patient</span>
            </button>
          </div>
        </header>

        {/* Toolbar */}
        <div className="px-6 py-4 flex flex-col sm:flex-row gap-4 shrink-0 bg-slate-50/50 backdrop-blur-sm z-10">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Search by patient name or phone..." 
                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm"
                    value={filters.searchQuery}
                    onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
                />
            </div>
            {/* Additional filters can go here */}
            <div className="flex items-center gap-2">
                 <button 
                    onClick={() => toggleSort('visitDate')}
                    className={`px-3 py-2 text-sm font-medium rounded-lg border flex items-center gap-2 transition-all ${sortConfig.field === 'visitDate' ? 'bg-white border-slate-300 text-slate-800 shadow-sm' : 'bg-transparent border-transparent text-slate-500 hover:bg-white hover:shadow-sm'}`}
                 >
                     <CalendarIcon size={16} /> Date {sortConfig.field === 'visitDate' && (sortConfig.order === 'desc' ? '↓' : '↑')}
                 </button>
                 <div className="h-6 w-px bg-slate-300 mx-1"></div>
                 <button className="p-2 text-slate-500 hover:bg-white hover:shadow-sm rounded-lg transition-all">
                     <Filter size={18} />
                 </button>
                 <button className="p-2 text-slate-500 hover:bg-white hover:shadow-sm rounded-lg transition-all">
                     <Settings size={18} />
                 </button>
            </div>
        </div>

        {/* Table/List View */}
        <div className="flex-1 overflow-auto scrollbar-thin px-6 pb-6">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden min-w-[800px]">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 w-32 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => toggleSort('visitDate')}>
                                Visit Date
                            </th>
                            <th className="px-6 py-4 w-48 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => toggleSort('patientName')}>
                                Patient Details
                            </th>
                            <th className="px-6 py-4">
                                Diagnosis & Findings
                            </th>
                            <th className="px-6 py-4 w-40 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => toggleSort('nextVisitDate')}>
                                Next Visit
                            </th>
                            <th className="px-6 py-4">
                                Comments
                            </th>
                            <th className="px-6 py-4 w-20 text-right">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredPatients.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-300">
                                            <Search size={24} />
                                        </div>
                                        <p>No patient records found.</p>
                                        <button 
                                            onClick={() => {
                                                setEditingPatient(null);
                                                setIsEditModalOpen(true);
                                            }}
                                            className="text-blue-600 hover:underline font-medium"
                                        >
                                            Add your first patient
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filteredPatients.map(patient => (
                                <tr key={patient.id} className="group hover:bg-blue-50/30 transition-colors">
                                    <td className="px-6 py-4 align-top text-slate-600 font-medium whitespace-nowrap">
                                        {patient.visitDate}
                                    </td>
                                    <td className="px-6 py-4 align-top">
                                        <div className="font-semibold text-slate-800">{patient.patientName}</div>
                                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                                            <Phone size={10} /> {patient.phoneNumber}
                                        </div>
                                        {selectedHospitalId === 'all' && (
                                            <div className="mt-1 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                                                {getHospitalName(patient.hospitalId)}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 align-top">
                                        {patient.diagnosis && (
                                            <div className="mb-1">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-100">
                                                    {patient.diagnosis}
                                                </span>
                                            </div>
                                        )}
                                        <p className="text-slate-600 text-xs line-clamp-2">{patient.clinicalFindings || '-'}</p>
                                    </td>
                                    <td className="px-6 py-4 align-top">
                                        <div className={`px-3 py-1.5 rounded-md border text-xs font-medium inline-block ${patient.nextVisitDate ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                                            {patient.nextVisitDate || 'Not Scheduled'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 align-top text-slate-600 text-xs italic">
                                        {patient.comments || <span className="text-slate-300">No comments</span>}
                                    </td>
                                    <td className="px-6 py-4 align-top text-right">
                                        <button 
                                            onClick={() => {
                                                setEditingPatient(patient);
                                                setIsEditModalOpen(true);
                                            }}
                                            className="text-blue-600 hover:text-blue-800 font-medium text-xs mr-3 hover:underline"
                                        >
                                            Edit
                                        </button>
                                        <button 
                                            onClick={() => handleDeletePatient(patient.id)}
                                            className="text-red-400 hover:text-red-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>

      </main>

      <EditPatientModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleSavePatient}
        initialData={editingPatient}
        hospitalId={selectedHospitalId === 'all' ? (hospitals[0]?.id || '') : selectedHospitalId}
        hospitals={hospitals}
      />
      
      <EditHospitalModal
        isOpen={isHospitalModalOpen}
        onClose={() => setIsHospitalModalOpen(false)}
        onSave={handleSaveHospital}
        initialData={editingHospital}
      />

    </div>
  );
};

export default App;