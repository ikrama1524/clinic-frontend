import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { paymentsAPI, patientsAPI } from '../services/api';

const PaymentForm = ({ payment, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    patient_id: '',
    amount: '',
    payment_date: '',
    payment_mode: 'cash'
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
    if (payment) {
      const paymentDate = new Date(payment.payment_date);
      setFormData({
        patient_id: payment.patient_id.toString(),
        amount: payment.amount.toString(),
        payment_date: paymentDate.toISOString().slice(0, 10), // Format for date input
        payment_mode: payment.payment_mode || 'cash'
      });
    } else {
      const today = new Date().toISOString().slice(0, 10);
      setFormData({
        patient_id: '',
        amount: '',
        payment_date: today,
        payment_mode: 'cash'
      });
    }
    setErrors({});
  }, [payment, isOpen]);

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
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }
    if (!formData.payment_date) newErrors.payment_date = 'Payment date is required';
    if (!formData.payment_mode) newErrors.payment_mode = 'Payment method is required';

    // Check if payment date is in the future
    const paymentDate = new Date(formData.payment_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day
    if (paymentDate > today) {
      newErrors.payment_date = 'Payment date cannot be in the future';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const paymentData = {
        ...formData,
        patient_id: parseInt(formData.patient_id),
        amount: parseFloat(formData.amount),
        payment_date: new Date(formData.payment_date).toISOString()
      };

      if (payment) {
        await paymentsAPI.update(payment.id, paymentData);
      } else {
        await paymentsAPI.create(paymentData);
      }
      
      onSave();
      onClose();
    } catch (error) {
      console.error('Error saving payment:', error);
      let errorMessage = 'Failed to save payment. Please try again.';
      if (error.response?.data?.detail) {
        if (Array.isArray(error.response.data.detail)) {
          errorMessage = error.response.data.detail.map(err => err.msg).join(', ');
        } else if (typeof error.response.data.detail === 'string') {
          errorMessage = error.response.data.detail;
        } else {
          errorMessage = 'Validation error occurred.';
        }
      }
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Format amount input to ensure valid decimal
    if (name === 'amount') {
      const numericValue = value.replace(/[^0-9.]/g, '');
      setFormData(prev => ({
        ...prev,
        [name]: numericValue
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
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
            {payment ? 'Edit Payment' : 'Record New Payment'}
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
                Amount ($) *
              </label>
              <input
                type="text"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                className={`form-input ${errors.amount ? 'border-red-500' : ''}`}
                placeholder="0.00"
              />
              {errors.amount && <p className="text-red-500 text-sm mt-1">{errors.amount}</p>}
            </div>

            <div>
              <label className="form-label">
                Payment Date *
              </label>
              <input
                type="date"
                name="payment_date"
                value={formData.payment_date}
                onChange={handleChange}
                className={`form-input ${errors.payment_date ? 'border-red-500' : ''}`}
              />
              {errors.payment_date && <p className="text-red-500 text-sm mt-1">{errors.payment_date}</p>}
            </div>

            <div>
              <label className="form-label">
                Payment Method *
              </label>
              <select
                name="payment_mode"
                value={formData.payment_mode}
                onChange={handleChange}
                className={`form-input ${errors.payment_mode ? 'border-red-500' : ''}`}
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="check">Check</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="insurance">Insurance</option>
                <option value="other">Other</option>
              </select>
              {errors.payment_mode && <p className="text-red-500 text-sm mt-1">{errors.payment_mode}</p>}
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
              {loading ? 'Saving...' : (payment ? 'Update Payment' : 'Record Payment')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentForm;