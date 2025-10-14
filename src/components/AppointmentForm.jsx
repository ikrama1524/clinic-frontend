import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { appointmentsAPI, patientsAPI } from '../services/api';

const AppointmentForm = ({ appointment, isOpen, onClose, onSave, selectedDate }) => {
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_name: '',
    appointment_date: '',
    status: 'scheduled'
  });
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      loadPatients();
    }
  }, [isOpen]);

  useEffect(() => {
    if (appointment) {
      const appointmentDate = new Date(appointment.appointment_date);
      setFormData({
        patient_id: appointment.patient_id.toString(),
        doctor_name: appointment.doctor_name || '',
        appointment_date: appointmentDate.toISOString().slice(0, 16), // Format for datetime-local input
        status: appointment.status || 'scheduled'
      });
    } else {
      const defaultDate = selectedDate ? new Date(selectedDate).toISOString().slice(0, 16) : '';
      setFormData({
        patient_id: '',
        doctor_name: '',
        appointment_date: defaultDate,
        status: 'scheduled'
      });
    }
    setErrors({});
  }, [appointment, isOpen]);

  const loadPatients = async () => {
    try {
      const response = await patientsAPI.getAll({ limit: 1000 }); // Get all patients for dropdown
      setPatients(response.data);
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.patient_id) newErrors.patient_id = 'Patient is required';
    if (!formData.doctor_name.trim()) newErrors.doctor_name = 'Doctor name is required';
    if (!formData.appointment_date) newErrors.appointment_date = 'Appointment date and time is required';
    if (!formData.status) newErrors.status = 'Status is required';

    // Check if appointment date is in the past
    const appointmentDate = new Date(formData.appointment_date);
    const now = new Date();
    if (appointmentDate < now && !appointment) {
      newErrors.appointment_date = 'Appointment date cannot be in the past';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const appointmentData = {
        ...formData,
        patient_id: parseInt(formData.patient_id),
        appointment_date: new Date(formData.appointment_date).toISOString()
      };

      if (appointment) {
        await appointmentsAPI.update(appointment.id, appointmentData);
      } else {
        await appointmentsAPI.create(appointmentData);
      }
      
      onSave();
      onClose();
    } catch (error) {
      console.error('Error saving appointment:', error);
      const errorMessage = error.response?.data?.detail || 'Failed to save appointment. Please try again.';
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-screen overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {appointment ? 'Edit Appointment' : 'Schedule New Appointment'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4">
            <div>
              <label className="form-label">
                Patient *
              </label>
              <select
                name="patient_id"
                value={formData.patient_id}
                onChange={handleChange}
                className={`form-input ${errors.patient_id ? 'border-red-500' : ''}`}
              >
                <option value="">Select a patient</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name} - {patient.mobile}
                  </option>
                ))}
              </select>
              {errors.patient_id && <p className="text-red-500 text-sm mt-1">{errors.patient_id}</p>}
            </div>

            <div>
              <label className="form-label">
                Doctor Name *
              </label>
              <input
                type="text"
                name="doctor_name"
                value={formData.doctor_name}
                onChange={handleChange}
                className={`form-input ${errors.doctor_name ? 'border-red-500' : ''}`}
                placeholder="Enter doctor name"
              />
              {errors.doctor_name && <p className="text-red-500 text-sm mt-1">{errors.doctor_name}</p>}
            </div>

            <div>
              <label className="form-label">
                Appointment Date & Time *
              </label>
              <input
                type="datetime-local"
                name="appointment_date"
                value={formData.appointment_date}
                onChange={handleChange}
                className={`form-input ${errors.appointment_date ? 'border-red-500' : ''}`}
              />
              {errors.appointment_date && <p className="text-red-500 text-sm mt-1">{errors.appointment_date}</p>}
            </div>

            <div>
              <label className="form-label">
                Status *
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={`form-input ${errors.status ? 'border-red-500' : ''}`}
              >
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              {errors.status && <p className="text-red-500 text-sm mt-1">{errors.status}</p>}
            </div>
          </div>

          {errors.submit && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600 text-sm">{errors.submit}</p>
            </div>
          )}

          <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : (appointment ? 'Update Appointment' : 'Schedule Appointment')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AppointmentForm;