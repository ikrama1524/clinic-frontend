import { useState, useEffect } from 'react';
import { Plus, Calendar, Search, Filter, Edit, Trash2, User, ClipboardList } from 'lucide-react';
import { visitsAPI, patientsAPI } from '../services/api';
import VisitForm from '../components/VisitForm';

const Visits = () => {
  const [visits, setVisits] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingVisit, setEditingVisit] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState('');
  const [visitTypeFilter, setVisitTypeFilter] = useState('');

  useEffect(() => {
    loadData();
  }, [selectedPatient, visitTypeFilter, searchTerm]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedPatient) params.patient_id = selectedPatient;
      
      const [visitsResponse, patientsResponse] = await Promise.all([
        visitsAPI.getAll(params),
        patientsAPI.getAll({ limit: 1000 })
      ]);
      
      let filteredVisits = visitsResponse.data;
      
      // Filter by visit type
      if (visitTypeFilter) {
        filteredVisits = filteredVisits.filter(visit => visit.visit_type === visitTypeFilter);
      }
      
      // Filter by search term (patient name or doctor name)
      if (searchTerm) {
        filteredVisits = filteredVisits.filter(visit => 
          visit.patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          visit.doctor_name?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      
      setVisits(filteredVisits);
      setPatients(patientsResponse.data);
    } catch (error) {
      console.error('Error loading visits:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddVisit = () => {
    setEditingVisit(null);
    setShowForm(true);
  };

  const handleEditVisit = (visit) => {
    setEditingVisit(visit);
    setShowForm(true);
  };

  const handleDeleteVisit = async (visit) => {
    if (window.confirm(`Are you sure you want to delete this visit for ${visit.patient?.name}?`)) {
      try {
        await visitsAPI.delete(visit.id);
        loadData();
      } catch (error) {
        console.error('Error deleting visit:', error);
        alert('Error deleting visit');
      }
    }
  };

  const handleFormSubmit = async (visitData) => {
    try {
      if (editingVisit) {
        await visitsAPI.update(editingVisit.id, visitData);
      } else {
        await visitsAPI.create(visitData);
      }
      setShowForm(false);
      setEditingVisit(null);
      loadData();
    } catch (error) {
      console.error('Error saving visit:', error);
      throw error;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getVisitTypeColor = (type) => {
    return type === 'new' 
      ? 'bg-blue-100 text-blue-800' 
      : 'bg-green-100 text-green-800';
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            Patient Visits
          </h1>
          <p className="text-gray-600 mt-2">Track and manage patient visit records</p>
        </div>
        
        <button
          onClick={handleAddVisit}
          className="btn-primary flex items-center gap-2 px-6 py-3"
        >
          <Plus className="h-5 w-5" />
          New Visit
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="form-label">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by patient or doctor name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pl-10"
              />
            </div>
          </div>
          
          <div>
            <label className="form-label">Filter by Patient</label>
            <select
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
              className="form-input"
            >
              <option value="">All Patients</option>
              {patients.map(patient => (
                <option key={patient.id} value={patient.id}>
                  {patient.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="form-label">Visit Type</label>
            <select
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
              className="form-input"
            >
              <option value="">All Types</option>
              <option value="new">New Visit</option>
              <option value="follow-up">Follow-up</option>
            </select>
          </div>
        </div>
      </div>

      {/* Visits Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="table-modern">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Visit Date</th>
                <th>Type</th>
                <th>Doctor</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visits.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <ClipboardList className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">No visits found</p>
                    <p className="text-gray-400 text-sm mt-2">
                      {searchTerm || selectedPatient || visitTypeFilter
                        ? 'Try adjusting your filters'
                        : 'Get started by adding a new visit'
                      }
                    </p>
                  </td>
                </tr>
              ) : (
                visits.map((visit) => (
                  <tr key={visit.id}>
                    <td>
                      <div className="flex items-center">
                        <User className="h-4 w-4 text-gray-400 mr-2" />
                        {visit.patient?.name || 'Unknown Patient'}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        {formatDate(visit.visit_date)}
                      </div>
                    </td>
                    <td>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getVisitTypeColor(visit.visit_type)}`}>
                        {visit.visit_type === 'new' ? 'New Visit' : 'Follow-up'}
                      </span>
                    </td>
                    <td>{visit.doctor_name || '-'}</td>
                    <td>
                      <div className="max-w-xs truncate">
                        {visit.notes || '-'}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditVisit(visit)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit visit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteVisit(visit)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete visit"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Visit Form Modal */}
      {showForm && (
        <VisitForm
          visit={editingVisit}
          patients={patients}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingVisit(null);
          }}
        />
      )}
    </div>
  );
};

export default Visits;