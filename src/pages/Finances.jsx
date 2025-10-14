import { useState, useEffect } from 'react';
import { Plus, AlertCircle, TrendingUp, BarChart3 } from 'lucide-react';
import PaymentForm from '../components/PaymentForm';
import PaymentTable from '../components/PaymentTable';
import RevenueDashboard from '../components/RevenueDashboard';
import { paymentsAPI } from '../services/api';

const Finances = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [message, setMessage] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' or 'payments'

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    setLoading(true);
    try {
      const response = await paymentsAPI.getAll({ limit: 1000 }); // Load all payments
      setPayments(response.data);
    } catch (error) {
      console.error('Error loading payments:', error);
      showMessage('Failed to load payments', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleAddPayment = () => {
    setEditingPayment(null);
    setShowForm(true);
  };

  const handleEditPayment = (payment) => {
    setEditingPayment(payment);
    setShowForm(true);
  };

  const handleDeletePayment = async (paymentId) => {
    try {
      await paymentsAPI.delete(paymentId);
      showMessage('Payment deleted successfully');
      loadPayments();
    } catch (error) {
      console.error('Error deleting payment:', error);
      const errorMessage = error.response?.data?.detail || 'Failed to delete payment';
      showMessage(errorMessage, 'error');
    }
  };

  const handleFormSave = () => {
    showMessage(editingPayment ? 'Payment updated successfully' : 'Payment recorded successfully');
    loadPayments();
  };

  const handleFormClose = () => {
    setShowForm(false);
  };

  // Calculate quick stats
  const totalRevenue = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const thisMonthRevenue = payments
    .filter(payment => {
      const paymentDate = new Date(payment.payment_date);
      const now = new Date();
      return paymentDate.getMonth() === now.getMonth() && paymentDate.getFullYear() === now.getFullYear();
    })
    .reduce((sum, payment) => sum + payment.amount, 0);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Finances</h1>
        <p className="text-gray-600">Track payments and financial analytics</p>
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

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">This Month</p>
              <p className="text-2xl font-bold">{formatCurrency(thisMonthRevenue)}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Total Payments</p>
              <p className="text-2xl font-bold">{payments.length}</p>
            </div>
            <Plus className="h-8 w-8 text-purple-200" />
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
          <div className="flex bg-gray-100 rounded-lg">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BarChart3 className="h-4 w-4 inline mr-2" />
              Analytics Dashboard
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'payments'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Plus className="h-4 w-4 inline mr-2" />
              Payment Records
            </button>
          </div>
          
          {activeTab === 'payments' && (
            <button 
              onClick={handleAddPayment}
              className="btn-primary flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Record Payment
            </button>
          )}
        </div>

        {/* Tab Content */}
        {activeTab === 'dashboard' ? (
          <RevenueDashboard />
        ) : (
          <div>
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Payment Records</h3>
              <p className="text-gray-600 text-sm">
                {payments.length > 0 ? `${payments.length} total payments` : 'No payments recorded yet'}
              </p>
            </div>
            <PaymentTable
              payments={payments}
              onEdit={handleEditPayment}
              onDelete={handleDeletePayment}
              loading={loading}
            />
          </div>
        )}
      </div>

      {/* Recent Payments Summary (only on dashboard tab) */}
      {activeTab === 'dashboard' && payments.length > 0 && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Payments</h3>
            <button 
              onClick={() => setActiveTab('payments')}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View all →
            </button>
          </div>
          <div className="space-y-3">
            {payments
              .sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date))
              .slice(0, 5)
              .map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">
                      {payment.patient?.name || 'Unknown Patient'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(payment.payment_date).toLocaleDateString()} • {payment.payment_mode}
                    </p>
                  </div>
                  <p className="font-semibold text-green-600">
                    {formatCurrency(payment.amount)}
                  </p>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Payment Form Modal */}
      <PaymentForm
        payment={editingPayment}
        isOpen={showForm}
        onClose={handleFormClose}
        onSave={handleFormSave}
      />
    </div>
  );
};

export default Finances;