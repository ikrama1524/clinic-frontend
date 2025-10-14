import { Calendar, Clock, User, Stethoscope, Edit, Trash2 } from 'lucide-react';
import { useState } from 'react';

const AppointmentList = ({ appointments, onEdit, onDelete }) => {
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleDeleteClick = (appointment) => {
    setDeleteConfirm(appointment);
  };

  const confirmDelete = () => {
    if (deleteConfirm) {
      onDelete(deleteConfirm.id);
      setDeleteConfirm(null);
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    switch (status) {
      case 'completed':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'cancelled':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'scheduled':
      default:
        return `${baseClasses} bg-blue-100 text-blue-800`;
    }
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
    };
  };

  const sortedAppointments = [...appointments].sort((a, b) => 
    new Date(a.appointment_date) - new Date(b.appointment_date)
  );

  return (
    <div className="space-y-4">
      {sortedAppointments.length === 0 ? (
        <div className="text-center py-8">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No appointments scheduled</p>
        </div>
      ) : (
        sortedAppointments.map((appointment) => {
          const { date, time } = formatDateTime(appointment.appointment_date);
          
          return (
            <div
              key={appointment.id}
              className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-2">
                    <div className="flex items-center text-gray-600">
                      <User className="h-4 w-4 mr-1" />
                      <span className="font-medium">{appointment.patient?.name || 'Unknown Patient'}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Stethoscope className="h-4 w-4 mr-1" />
                      <span>Dr. {appointment.doctor_name}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-500 mb-2">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>{date}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>{time}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <span className={getStatusBadge(appointment.status)}>
                      {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                    </span>
                  </div>
                </div>
                
                <div className="flex space-x-2 ml-4">
                  <button
                    onClick={() => onEdit(appointment)}
                    className="text-indigo-600 hover:text-indigo-900 p-1 rounded"
                    title="Edit Appointment"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(appointment)}
                    className="text-red-600 hover:text-red-900 p-1 rounded"
                    title="Delete Appointment"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              {appointment.patient?.mobile && (
                <div className="mt-2 text-sm text-gray-500">
                  Contact: {appointment.patient.mobile}
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Confirm Delete
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete the appointment for{' '}
                <strong>{deleteConfirm.patient?.name || 'Unknown Patient'}</strong>{' '}
                with Dr. {deleteConfirm.doctor_name}? This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="btn-danger"
                >
                  Delete Appointment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentList;