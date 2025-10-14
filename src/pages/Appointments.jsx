import { useState, useEffect } from 'react';
import { Plus, AlertCircle, Calendar as CalendarIcon, List } from 'lucide-react';
import AppointmentForm from '../components/AppointmentForm';
import AppointmentCalendar from '../components/AppointmentCalendar';
import AppointmentList from '../components/AppointmentList';
import { appointmentsAPI } from '../services/api';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [message, setMessage] = useState(null);
  const [view, setView] = useState('calendar'); // 'calendar' or 'list'
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const response = await appointmentsAPI.getAll({ limit: 1000 }); // Load all appointments
      setAppointments(response.data);
    } catch (error) {
      console.error('Error loading appointments:', error);
      showMessage('Failed to load appointments', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleAddAppointment = (slotInfo = null) => {
    setEditingAppointment(null);
    if (slotInfo) {
      // Pre-fill with selected date/time from calendar
      setSelectedDate(slotInfo.start);
    }
    setShowForm(true);
  };

  const handleEditAppointment = (appointment) => {
    setEditingAppointment(appointment);
    setSelectedDate(null);
    setShowForm(true);
  };

  const handleSelectEvent = (event) => {
    // When clicking on a calendar event, edit the appointment
    handleEditAppointment(event.resource);
  };

  const handleSelectSlot = (slotInfo) => {
    // When clicking on empty calendar slot, create new appointment
    handleAddAppointment(slotInfo);
  };

  const handleDeleteAppointment = async (appointmentId) => {
    try {
      await appointmentsAPI.delete(appointmentId);
      showMessage('Appointment deleted successfully');
      loadAppointments();
    } catch (error) {
      console.error('Error deleting appointment:', error);
      const errorMessage = error.response?.data?.detail || 'Failed to delete appointment';
      showMessage(errorMessage, 'error');
    }
  };

  const handleFormSave = () => {
    showMessage(editingAppointment ? 'Appointment updated successfully' : 'Appointment scheduled successfully');
    loadAppointments();
    setSelectedDate(null);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setSelectedDate(null);
  };

  // Filter upcoming appointments (next 7 days)
  const upcomingAppointments = appointments
    .filter(apt => {
      const aptDate = new Date(apt.appointment_date);
      const now = new Date();
      const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      return aptDate >= now && aptDate <= weekFromNow && apt.status === 'scheduled';
    })
    .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
        <p className="text-gray-600">Schedule and manage patient appointments</p>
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

      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold">Appointment Schedule</h2>
            <div className="flex bg-gray-100 rounded-lg">
              <button
                onClick={() => setView('calendar')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  view === 'calendar'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <CalendarIcon className="h-4 w-4 inline mr-1" />
                Calendar
              </button>
              <button
                onClick={() => setView('list')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  view === 'list'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <List className="h-4 w-4 inline mr-1" />
                List
              </button>
            </div>
          </div>
          
          <button 
            onClick={() => handleAddAppointment()}
            className="btn-primary flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Appointment
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="ml-3 text-gray-500">Loading appointments...</p>
          </div>
        ) : view === 'calendar' ? (
          <AppointmentCalendar
            appointments={appointments}
            onSelectEvent={handleSelectEvent}
            onSelectSlot={handleSelectSlot}
          />
        ) : (
          <AppointmentList
            appointments={appointments}
            onEdit={handleEditAppointment}
            onDelete={handleDeleteAppointment}
          />
        )}
      </div>

      {/* Upcoming Appointments Summary */}
      {upcomingAppointments.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Upcoming This Week ({upcomingAppointments.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingAppointments.slice(0, 6).map((appointment) => (
              <div key={appointment.id} className="bg-blue-50 p-4 rounded-lg">
                <div className="font-medium text-blue-900">
                  {appointment.patient?.name || 'Unknown Patient'}
                </div>
                <div className="text-sm text-blue-700">
                  Dr. {appointment.doctor_name}
                </div>
                <div className="text-sm text-blue-600 mt-1">
                  {new Date(appointment.appointment_date).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
            ))}
          </div>
          {upcomingAppointments.length > 6 && (
            <p className="text-sm text-gray-500 mt-4">
              ...and {upcomingAppointments.length - 6} more this week
            </p>
          )}
        </div>
      )}

      {/* Appointment Form Modal */}
      <AppointmentForm
        appointment={editingAppointment}
        isOpen={showForm}
        onClose={handleFormClose}
        onSave={handleFormSave}
        selectedDate={selectedDate}
      />
    </div>
  );
};

export default Appointments;