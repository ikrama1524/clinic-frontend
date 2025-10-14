import { useState, useEffect } from 'react';
import { X, Calendar, User, FileText, Stethoscope, ClipboardList, Pill, TestTube, CalendarCheck } from 'lucide-react';

const VisitForm = ({ visit, patients, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    patient_id: '',
    visit_date: '',
    visit_type: 'new',
    doctor_name: '',
    notes: '',
    observation: '',
    diagnosis: '',
    medicines: '',
    next_visit_date: '',
    tests: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (visit) {
      setFormData({
        patient_id: visit.patient_id || '',
        visit_date: visit.visit_date || '',
        visit_type: visit.visit_type || 'new',
        doctor_name: visit.doctor_name || '',
        notes: visit.notes || '',
        observation: visit.observation || '',
        diagnosis: visit.diagnosis || '',
        medicines: visit.medicines || '',
        next_visit_date: visit.next_visit_date || '',
        tests: visit.tests || ''
      });
    } else {
      // Set today's date as default for new visits
      const today = new Date().toISOString().split('T')[0];
      setFormData(prev => ({
        ...prev,
        visit_date: today
      }));
    }
  }, [visit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.patient_id) {
      newErrors.patient_id = 'Patient is required';
    }
    if (!formData.visit_date) {
      newErrors.visit_date = 'Visit date is required';
    }
    if (!formData.visit_type) {
      newErrors.visit_type = 'Visit type is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting form:', error);
      setErrors({ submit: 'Failed to save visit. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const getSelectedPatient = () => {
    return patients.find(p => p.id === parseInt(formData.patient_id));
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {visit ? 'Edit Visit' : 'New Visit'}
            </h2>
            <p className="text-gray-600 mt-1">
              {visit ? 'Update visit information' : 'Record a new patient visit'}
            </p>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-6 w-6 text-gray-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {errors.submit && (
            <div className="alert-error">
              {errors.submit}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Patient Selection */}
            <div className="md:col-span-2">
              <label className="form-label">
                <User className="h-4 w-4 inline mr-2" />
                Patient *
              </label>
              <select
                name="patient_id"
                value={formData.patient_id}
                onChange={handleChange}
                className={`form-input ${errors.patient_id ? 'border-red-500' : ''}`}
                required
              >
                <option value="">Select a patient</option>
                {patients.map(patient => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name} - {patient.age}y {patient.gender}
                  </option>
                ))}
              </select>
              {errors.patient_id && (
                <p className="text-red-500 text-sm mt-1">{errors.patient_id}</p>
              )}
              
              {/* Patient Info Preview */}
              {getSelectedPatient() && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="text-sm text-blue-800">
                    <strong>{getSelectedPatient().name}</strong> • 
                    Age: {getSelectedPatient().age} • 
                    Gender: {getSelectedPatient().gender} • 
                    Mobile: {getSelectedPatient().mobile}
                  </div>
                </div>
              )}
            </div>

            {/* Visit Date */}
            <div>
              <label className="form-label">
                <Calendar className="h-4 w-4 inline mr-2" />
                Visit Date *
              </label>
              <input
                type="date"
                name="visit_date"
                value={formData.visit_date}
                onChange={handleChange}
                className={`form-input ${errors.visit_date ? 'border-red-500' : ''}`}
                required
              />
              {errors.visit_date && (
                <p className="text-red-500 text-sm mt-1">{errors.visit_date}</p>
              )}
            </div>

            {/* Visit Type */}
            <div>
              <label className="form-label">
                <FileText className="h-4 w-4 inline mr-2" />
                Visit Type *
              </label>
              <select
                name="visit_type"
                value={formData.visit_type}
                onChange={handleChange}
                className={`form-input ${errors.visit_type ? 'border-red-500' : ''}`}
                required
              >
                <option value="new">New Visit</option>
                <option value="follow-up">Follow-up</option>
              </select>
              {errors.visit_type && (
                <p className="text-red-500 text-sm mt-1">{errors.visit_type}</p>
              )}
            </div>

            {/* Doctor Name */}
            <div className="md:col-span-2">
              <label className="form-label">
                <Stethoscope className="h-4 w-4 inline mr-2" />
                Doctor Name
              </label>
              <input
                type="text"
                name="doctor_name"
                value={formData.doctor_name}
                onChange={handleChange}
                placeholder="Enter doctor's name"
                className="form-input"
              />
            </div>

            {/* Observation */}
            <div className="md:col-span-2">
              <label className="form-label">
                <ClipboardList className="h-4 w-4 inline mr-2" />
                Observation
              </label>
              <textarea
                name="observation"
                value={formData.observation}
                onChange={handleChange}
                placeholder="Enter patient observations, symptoms..."
                rows={3}
                className="form-input resize-none"
              />
            </div>

            {/* Diagnosis */}
            <div className="md:col-span-2">
              <label className="form-label">
                <Stethoscope className="h-4 w-4 inline mr-2" />
                Diagnosis
              </label>
              <textarea
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleChange}
                placeholder="Enter diagnosis..."
                rows={3}
                className="form-input resize-none"
              />
            </div>

            {/* Medicines */}
            <div className="md:col-span-2">
              <label className="form-label">
                <Pill className="h-4 w-4 inline mr-2" />
                Medicines
              </label>
              <textarea
                name="medicines"
                value={formData.medicines}
                onChange={handleChange}
                placeholder="Enter prescribed medicines (one per line)..."
                rows={4}
                className="form-input resize-none"
              />
            </div>

            {/* Tests */}
            <div className="md:col-span-2">
              <label className="form-label">
                <TestTube className="h-4 w-4 inline mr-2" />
                Tests Recommended
              </label>
              <textarea
                name="tests"
                value={formData.tests}
                onChange={handleChange}
                placeholder="Enter recommended tests..."
                rows={2}
                className="form-input resize-none"
              />
            </div>

            {/* Next Visit Date */}
            <div>
              <label className="form-label">
                <CalendarCheck className="h-4 w-4 inline mr-2" />
                Next Visit Date
              </label>
              <input
                type="date"
                name="next_visit_date"
                value={formData.next_visit_date}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            {/* Notes */}
            <div className="md:col-span-2">
              <label className="form-label">
                <FileText className="h-4 w-4 inline mr-2" />
                Additional Notes
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Enter any additional notes..."
                rows={3}
                className="form-input resize-none"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="btn-secondary px-6 py-3"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary px-6 py-3"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </div>
              ) : (
                visit ? 'Update Visit' : 'Save Visit'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VisitForm;