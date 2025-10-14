import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

const AppointmentCalendar = ({ appointments, onSelectEvent, onSelectSlot }) => {
  // Format appointments for react-big-calendar
  const events = appointments.map(appointment => ({
    id: appointment.id,
    title: `${appointment.patient?.name || 'Unknown Patient'} - Dr. ${appointment.doctor_name}`,
    start: new Date(appointment.appointment_date),
    end: new Date(new Date(appointment.appointment_date).getTime() + 60 * 60 * 1000), // 1 hour default
    resource: appointment,
    allDay: false
  }));

  // Custom event style based on appointment status
  const eventStyleGetter = (event) => {
    const appointment = event.resource;
    let backgroundColor = '#3174ad'; // Default blue
    
    switch (appointment.status) {
      case 'completed':
        backgroundColor = '#10b981'; // Green
        break;
      case 'cancelled':
        backgroundColor = '#ef4444'; // Red
        break;
      case 'scheduled':
      default:
        backgroundColor = '#3b82f6'; // Blue
        break;
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block'
      }
    };
  };

  // Custom event component to show more details
  const EventComponent = ({ event }) => {
    const appointment = event.resource;
    return (
      <div className="text-xs">
        <div className="font-medium">{appointment.patient?.name || 'Unknown Patient'}</div>
        <div>Dr. {appointment.doctor_name}</div>
        <div className="capitalize">{appointment.status}</div>
      </div>
    );
  };

  return (
    <div className="h-96 lg:h-[600px]">
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        onSelectEvent={onSelectEvent}
        onSelectSlot={onSelectSlot}
        selectable
        eventPropGetter={eventStyleGetter}
        components={{
          event: EventComponent
        }}
        views={['month', 'week', 'day', 'agenda']}
        defaultView="week"
        step={30}
        timeslots={2}
        min={new Date(2023, 0, 1, 8, 0)} // 8 AM
        max={new Date(2023, 0, 1, 20, 0)} // 8 PM
        formats={{
          timeGutterFormat: 'HH:mm',
          eventTimeRangeFormat: ({ start, end }, culture, localizer) =>
            localizer.format(start, 'HH:mm', culture) + ' - ' + localizer.format(end, 'HH:mm', culture),
          agendaTimeFormat: 'HH:mm',
          agendaTimeRangeFormat: ({ start, end }, culture, localizer) =>
            localizer.format(start, 'HH:mm', culture) + ' - ' + localizer.format(end, 'HH:mm', culture)
        }}
        className="bg-white rounded-lg shadow p-4"
      />
      
      {/* Legend */}
      <div className="flex items-center justify-center space-x-6 mt-4 text-sm">
        <div className="flex items-center">
          <div className="w-4 h-4 bg-blue-500 rounded mr-2"></div>
          <span>Scheduled</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
          <span>Completed</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
          <span>Cancelled</span>
        </div>
      </div>
    </div>
  );
};

export default AppointmentCalendar;