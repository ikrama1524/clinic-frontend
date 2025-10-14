import { useState, useEffect, useRef } from 'react';
import { Download, Upload, Plus, AlertCircle, X, Calendar, ClipboardList, Stethoscope, Pill, TestTube, CalendarCheck, FileText } from 'lucide-react';
import PatientForm from '../components/PatientForm';
import PatientTable from '../components/PatientTable';
import { patientsAPI, importExportAPI, visitsAPI } from '../services/api';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [viewingPatient, setViewingPatient] = useState(null);
  const [patientVisits, setPatientVisits] = useState([]);
  const [loadingVisits, setLoadingVisits] = useState(false);
  const [message, setMessage] = useState(null);
  const fileInputRef = useRef(null);

  const PATIENTS_PER_PAGE = 10;

  useEffect(() => {
    loadPatients();
  }, [currentPage, searchTerm]);

  const loadPatients = async () => {
    setLoading(true);
    try {
      const params = {
        skip: (currentPage - 1) * PATIENTS_PER_PAGE,
        limit: PATIENTS_PER_PAGE,
      };
      
      if (searchTerm.trim()) {
        params.search = searchTerm.trim();
      }

      const response = await patientsAPI.getAll(params);
      setPatients(response.data);
      
      // Check if there are more pages by seeing if we got a full page
      setHasMorePages(response.data.length === PATIENTS_PER_PAGE);
    } catch (error) {
      console.error('Error loading patients:', error);
      showMessage('Failed to load patients', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleAddPatient = () => {
    setEditingPatient(null);
    setShowForm(true);
  };

  const handleEditPatient = (patient) => {
    setEditingPatient(patient);
    setShowForm(true);
  };

  const handleViewPatient = async (patient) => {
    setViewingPatient(patient);
    setLoadingVisits(true);
    try {
      const response = await visitsAPI.getAll({ patient_id: patient.id, limit: 1000 });
      setPatientVisits(response.data);
    } catch (error) {
      console.error('Error loading patient visits:', error);
      showMessage('Failed to load patient visits', 'error');
      setPatientVisits([]);
    } finally {
      setLoadingVisits(false);
    }
  };

  const handleDeletePatient = async (patientId) => {
    try {
      await patientsAPI.delete(patientId);
      showMessage('Patient deleted successfully');
      loadPatients();
    } catch (error) {
      console.error('Error deleting patient:', error);
      const errorMessage = error.response?.data?.detail || 'Failed to delete patient';
      showMessage(errorMessage, 'error');
    }
  };

  const handleFormSave = () => {
    showMessage(editingPatient ? 'Patient updated successfully' : 'Patient added successfully');
    loadPatients();
  };

  const handleSearchChange = (term) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  const handleExportCSV = async () => {
    try {
      const response = await importExportAPI.exportPatients();
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'patients_export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      showMessage('Patients exported successfully');
    } catch (error) {
      console.error('Error exporting patients:', error);
      showMessage('Failed to export patients', 'error');
    }
  };

  const handleImportCSV = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      showMessage('Please select a CSV file', 'error');
      return;
    }

    try {
      await importExportAPI.importPatients(file);
      showMessage('Patients imported successfully');
      loadPatients();
    } catch (error) {
      console.error('Error importing patients:', error);
      const errorMessage = error.response?.data?.detail || 'Failed to import patients';
      showMessage(errorMessage, 'error');
    }

    // Reset file input
    event.target.value = '';
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Patients</h1>
        <p className="text-gray-600">Manage patient records and information</p>
      </div>

      {message && (
        <div className={`mb-4 p-4 rounded-md ${
          message.type === 'error' 
            ? 'bg-red-50 border border-red-200 text-red-700' 
            : 'bg-green-50 border border-green-200 text-green-700'
        }`}>
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            {message.text}
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
          <h2 className="text-xl font-semibold">Patient Management</h2>
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={handleImportCSV}
              className="btn-secondary flex items-center"
            >
              <Upload className="h-4 w-4 mr-2" />
              Import CSV
            </button>
            <button 
              onClick={handleExportCSV}
              className="btn-secondary flex items-center"
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </button>
            <button 
              onClick={handleAddPatient}
              className="btn-primary flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Patient
            </button>
          </div>
        </div>

        <PatientTable
          patients={patients}
          loading={loading}
          onEdit={handleEditPatient}
          onDelete={handleDeletePatient}
          onView={handleViewPatient}
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
          currentPage={currentPage}
          hasMorePages={hasMorePages}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Patient Form Modal */}
      <PatientForm
        patient={editingPatient}
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSave={handleFormSave}
      />

      {/* Patient View Modal with Visits */}
      {viewingPatient && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden border border-white/40">
            <div className="flex items-center justify-between p-8 border-b border-gray-200">
              <div>
                <h2 className="text-3xl font-black bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 bg-clip-text text-transparent">
                  {viewingPatient.name}
                </h2>
                <p className="text-gray-600 mt-1">Patient Details & Visit History</p>
              </div>
              <button
                onClick={() => setViewingPatient(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-6 w-6 text-gray-400" />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto max-h-[calc(90vh-180px)]">
              {/* Patient Basic Info */}
              <div className="card mb-8">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Patient Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Age</label>
                    <p className="text-gray-900">{viewingPatient.age} years</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Gender</label>
                    <p className="text-gray-900 capitalize">{viewingPatient.gender}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Mobile</label>
                    <p className="text-gray-900">{viewingPatient.mobile}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Referral</label>
                    <p className="text-gray-900">{viewingPatient.referral || 'Not specified'}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Address</label>
                    <p className="text-gray-900">{viewingPatient.address || 'Not provided'}</p>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Medical History</label>
                    <p className="text-gray-900 whitespace-pre-wrap">{viewingPatient.history || 'No history recorded'}</p>
                  </div>
                </div>
              </div>

              {/* Visit History */}
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-6">Visit History ({patientVisits.length})</h3>
                
                {loadingVisits ? (
                  <div className="flex justify-center py-12">
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : patientVisits.length === 0 ? (
                  <div className="card text-center py-12">
                    <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No visits recorded yet</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {patientVisits.map((visit) => (
                      <div key={visit.id} className="card hover:shadow-2xl transition-all duration-500">
                        {/* Visit Header */}
                        <div className="flex items-center gap-4 mb-6 pb-4 border-b border-gray-200">
                          <div className="p-3 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50">
                            <Calendar className="h-6 w-6 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-lg font-bold text-gray-900">
                              {new Date(visit.visit_date).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </p>
                            <p className="text-sm text-gray-600">
                              {visit.visit_type === 'new' ? 'New Visit' : 'Follow-up'} • {visit.doctor_name || 'No doctor assigned'}
                            </p>
                          </div>
                        </div>

                        {/* Prescription Section */}
                        <div className="mb-4">
                          <div className="flex items-center gap-2 mb-4">
                            <FileText className="h-5 w-5 text-indigo-600" />
                            <h4 className="text-base font-bold text-gray-800">Prescription</h4>
                          </div>
                          <div className="pl-7 space-y-4">
                            <div>
                              <div className="flex items-start gap-3">
                                <ClipboardList className="h-5 w-5 text-blue-600 mt-1" />
                                <div className="flex-1">
                                  <label className="block text-sm font-bold text-gray-700 mb-2">Observation</label>
                                  <p className="text-gray-900 whitespace-pre-wrap bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                                    {visit.observation || '-'}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div>
                              <div className="flex items-start gap-3">
                                <Stethoscope className="h-5 w-5 text-purple-600 mt-1" />
                                <div className="flex-1">
                                  <label className="block text-sm font-bold text-gray-700 mb-2">Diagnosis</label>
                                  <p className="text-gray-900 whitespace-pre-wrap bg-purple-50/50 p-4 rounded-xl border border-purple-100">
                                    {visit.diagnosis || '-'}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div>
                              <div className="flex items-start gap-3">
                                <Pill className="h-5 w-5 text-pink-600 mt-1" />
                                <div className="flex-1">
                                  <label className="block text-sm font-bold text-gray-700 mb-2">Medicines</label>
                                  <p className="text-gray-900 whitespace-pre-wrap bg-pink-50/50 p-4 rounded-xl border border-pink-100">
                                    {visit.medicines || '-'}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div>
                              <div className="flex items-start gap-3">
                                <TestTube className="h-5 w-5 text-green-600 mt-1" />
                                <div className="flex-1">
                                  <label className="block text-sm font-bold text-gray-700 mb-2">Tests Recommended</label>
                                  <p className="text-gray-900 whitespace-pre-wrap bg-green-50/50 p-4 rounded-xl border border-green-100">
                                    {visit.tests || '-'}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div>
                              <div className="flex items-start gap-3">
                                <CalendarCheck className="h-5 w-5 text-orange-600 mt-1" />
                                <div className="flex-1">
                                  <label className="block text-sm font-bold text-gray-700 mb-2">Next Visit Date</label>
                                  <p className="text-gray-900 bg-orange-50/50 p-3 rounded-xl border border-orange-100">
                                    {visit.next_visit_date ? new Date(visit.next_visit_date).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric'
                                    }) : '-'}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div>
                              <div className="flex items-start gap-3">
                                <FileText className="h-5 w-5 text-gray-600 mt-1" />
                                <div className="flex-1">
                                  <label className="block text-sm font-bold text-gray-700 mb-2">Additional Notes</label>
                                  <p className="text-gray-900 whitespace-pre-wrap bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                                    {visit.notes || '-'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end p-6 border-t border-gray-200">
              <button
                onClick={() => setViewingPatient(null)}
                className="btn-secondary px-8 py-4"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden file input for CSV import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};

export default Patients;