import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  Activity,
  Clock,
  CheckCircle,
  AlertCircle,
  BarChart3,
  PieChart as PieChartIcon,
  Plus,
  ArrowRight,
  FileText,
  Settings,
  ClipboardList,
  X
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, PieChart as PieChartRecharts, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import DashboardCard from '../components/DashboardCard';
import StatCard from '../components/StatCard';
import { analyticsAPI, patientsAPI, appointmentsAPI, paymentsAPI, visitsAPI } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [todaysAppointments, setTodaysAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Date range state for patient distribution
  const [dateRange, setDateRange] = useState(() => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return {
      startDate: firstDay.toISOString().split('T')[0],
      endDate: lastDay.toISOString().split('T')[0]
    };
  });

  useEffect(() => {
    loadDashboardData();
  }, [dateRange.startDate, dateRange.endDate]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Load analytics data with date range
      const [analyticsResponse, patientsResponse, appointmentsResponse, paymentsResponse, visitsResponse, allAppointmentsResponse] = await Promise.all([
        analyticsAPI.getDashboardStats(dateRange.startDate, dateRange.endDate),
        patientsAPI.getAll({ limit: 10 }),
        appointmentsAPI.getAll({ limit: 10 }),
        paymentsAPI.getAll({ limit: 10 }),
        visitsAPI.getAll({ limit: 10 }),
        appointmentsAPI.getAll({ limit: 1000 }) // Get all appointments to filter today's
      ]);

      setDashboardData(analyticsResponse.data);
      
      // Filter and sort today's appointments
      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);
      
      const todaysAppts = allAppointmentsResponse.data
        .filter(appointment => {
          const appointmentDate = new Date(appointment.appointment_date);
          return appointmentDate >= todayStart && appointmentDate <= todayEnd;
        })
        .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));
      
      setTodaysAppointments(todaysAppts);
      
      // Create recent activity feed
      const activities = [];
      if (patientsResponse.data.length > 0) {
        activities.push({
          id: 1,
          type: 'patient',
          message: `${patientsResponse.data.length} patients registered`,
          time: 'Recently',
          icon: Users,
          color: 'text-blue-600'
        });
      }
      if (appointmentsResponse.data.length > 0) {
        activities.push({
          id: 2,
          type: 'appointment',
          message: `${appointmentsResponse.data.length} appointments scheduled`,
          time: 'Recently',
          icon: Calendar,
          color: 'text-green-600'
        });
      }
      if (paymentsResponse.data.length > 0) {
        activities.push({
          id: 3,
          type: 'payment',
          message: `${paymentsResponse.data.length} payments processed`,
          time: 'Recently',
          icon: DollarSign,
          color: 'text-purple-600'
        });
      }
      if (visitsResponse.data.length > 0) {
        activities.push({
          id: 4,
          type: 'visit',
          message: `${visitsResponse.data.length} patient visits recorded`,
          time: 'Recently',
          icon: ClipboardList,
          color: 'text-indigo-600'
        });
      }
      setRecentActivity(activities);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  // Sample chart data
  const appointmentTrendData = dashboardData?.appointment_stats?.appointment_counts || [];
  
  const patientTypeData = [
    { name: 'New Patients', value: dashboardData?.patient_stats?.new_patients || 0, color: '#3b82f6' },
    { name: 'Follow-up', value: dashboardData?.patient_stats?.followup_patients || 0, color: '#10b981' },
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="p-6 space-y-8">
      {/* Header with Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-3">
            Dashboard
          </h1>
          <p className="text-lg text-gray-600">Welcome back! Here's what's happening at your clinic today.</p>
        </div>
        
        {/* Quick Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/patients/new')}
            className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Patient
          </button>
          <button
            onClick={() => navigate('/appointments/new')}
            className="btn-secondary flex items-center gap-2 px-4 py-2 text-sm"
          >
            <Calendar className="h-4 w-4" />
            Schedule Appointment
          </button>
          <button
            onClick={() => navigate('/visits')}
            className="btn-secondary flex items-center gap-2 px-4 py-2 text-sm"
          >
            <ClipboardList className="h-4 w-4" />
            New Visit
          </button>
          <button
            onClick={() => navigate('/finances')}
            className="btn-secondary flex items-center gap-2 px-4 py-2 text-sm"
          >
            <DollarSign className="h-4 w-4" />
            Payments
          </button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Total Patients"
          value={dashboardData?.patient_stats?.total_patients || 0}
          subtitle="Registered patients"
          icon={Users}
          gradient="from-blue-500 to-blue-600"
          trend="up"
          trendValue="+12%"
          isLoading={loading}
        />
        
        <DashboardCard
          title="Today's Appointments"
          value={dashboardData?.appointment_stats?.daily_appointments || 0}
          subtitle="Scheduled for today"
          icon={Calendar}
          gradient="from-green-500 to-green-600"
          trend="up"
          trendValue="+5%"
          isLoading={loading}
        />
        
        <DashboardCard
          title="Monthly Revenue"
          value={formatCurrency(dashboardData?.finance_stats?.monthly_revenue)}
          subtitle="This month's earnings"
          icon={DollarSign}
          gradient="from-purple-500 to-purple-600"
          trend="up"
          trendValue="+18%"
          isLoading={loading}
        />
        
        <DashboardCard
          title="Patient Visits"
          value={dashboardData?.visit_stats?.total_visits || 0}
          subtitle="Total recorded visits"
          icon={ClipboardList}
          gradient="from-indigo-500 to-indigo-600"
          trend="up"
          trendValue="+8%"
          isLoading={loading}
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          icon={Activity}
          title="Avg Patients/Day"
          value={dashboardData?.patient_stats?.avg_patients_per_day?.toFixed(1) || '0.0'}
          change="+2.3%"
          changeType="positive"
          iconColor="text-emerald-600"
          isLoading={loading}
        />
        
        <StatCard
          icon={CheckCircle}
          title="New Patients"
          value={dashboardData?.patient_stats?.new_patients || 0}
          change="+8.1%"
          changeType="positive"
          iconColor="text-blue-600"
          isLoading={loading}
        />
        
        <StatCard
          icon={TrendingUp}
          title="Daily Revenue"
          value={formatCurrency(dashboardData?.finance_stats?.daily_revenue)}
          change="+15.3%"
          changeType="positive"
          iconColor="text-purple-600"
          isLoading={loading}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Today's Appointments */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Today's Appointments</h3>
              <p className="text-sm text-gray-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <Calendar className="h-5 w-5 text-gray-400" />
          </div>
          
          {/* Today's Appointment Timeline */}
          <div className="space-y-4">
            {todaysAppointments.length > 0 ? (
              todaysAppointments.map((appointment, index) => {
                const appointmentTime = new Date(appointment.appointment_date);
                const timeString = appointmentTime.toLocaleTimeString('en-US', { 
                  hour: 'numeric', 
                  minute: '2-digit',
                  hour12: true 
                });
                
                const getStatusColor = (status) => {
                  switch(status.toLowerCase()) {
                    case 'completed': return 'bg-green-100 text-green-800 border-green-200';
                    case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
                    case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
                    default: return 'bg-gray-100 text-gray-800 border-gray-200';
                  }
                };

                const getStatusIcon = (status) => {
                  switch(status.toLowerCase()) {
                    case 'completed': return <CheckCircle className="h-4 w-4" />;
                    case 'cancelled': return <X className="h-4 w-4" />;
                    case 'scheduled': return <Clock className="h-4 w-4" />;
                    default: return <Calendar className="h-4 w-4" />;
                  }
                };

                return (
                  <div key={appointment.id} className="relative">
                    {/* Timeline line */}
                    {index < todaysAppointments.length - 1 && (
                      <div className="absolute left-6 top-12 w-0.5 h-8 bg-gray-200"></div>
                    )}
                    
                    <div className="flex items-start space-x-4">
                      {/* Time indicator */}
                      <div className="flex flex-col items-center">
                        <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full border-2 border-blue-200">
                          <Clock className="h-5 w-5 text-blue-600" />
                        </div>
                        <span className="text-xs font-medium text-blue-600 mt-1">{timeString}</span>
                      </div>
                      
                      {/* Appointment details */}
                      <div className="flex-1 min-w-0">
                        <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2 mb-2">
                                <h4 className="text-sm font-semibold text-gray-900 truncate">
                                  {appointment.patient?.name || 'Unknown Patient'}
                                </h4>
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                                  {getStatusIcon(appointment.status)}
                                  <span className="ml-1 capitalize">{appointment.status}</span>
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mb-1">
                                Dr. {appointment.doctor_name}
                              </p>
                              {appointment.patient?.phone && (
                                <p className="text-xs text-gray-500">
                                  📞 {appointment.patient.phone}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12">
                <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-500 mb-2">No appointments today</h4>
                <p className="text-sm text-gray-400">Enjoy your free day or schedule new appointments</p>
                <button
                  onClick={() => navigate('/appointments/new')}
                  className="mt-4 btn-primary px-4 py-2 text-sm"
                >
                  Schedule Appointment
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Patient Types Distribution */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Patient Distribution</h3>
            <PieChartIcon className="h-5 w-5 text-gray-400" />
          </div>
          
          {/* Date Range Controls */}
          <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">From:</label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">To:</label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="text-sm text-gray-600">
              {dashboardData?.patient_stats?.date_range && (
                <span>
                  Period: {new Date(dashboardData.patient_stats.date_range.start_date).toLocaleDateString()} - {new Date(dashboardData.patient_stats.date_range.end_date).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
          {patientTypeData.some(d => d.value > 0) ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChartRecharts>
                <Pie
                  data={patientTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent, value }) => value > 0 ? `${name} (${(percent * 100).toFixed(0)}%)` : ''}
                  outerRadius={80}
                  innerRadius={30}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {patientTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} />
              </PieChartRecharts>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <div className="text-center">
                <PieChartIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">No patient data yet</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity & Quick Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900">Recent Activity</h3>
            <button 
              onClick={() => navigate('/patients')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
            >
              View All <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          {recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.map((activity) => {
                const Icon = activity.icon;
                return (
                  <div key={activity.id} className="flex items-center p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 cursor-pointer group">
                    <div className={`p-3 rounded-full bg-white shadow-sm ${activity.color} group-hover:scale-110 transition-transform`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="ml-4 flex-1">
                      <p className="text-sm font-semibold text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <Activity className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No recent activity</p>
              <p className="text-gray-400 text-sm mt-2">Get started by adding patients or scheduling appointments</p>
            </div>
          )}
        </div>

        {/* Quick Navigation */}
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h3>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/patients')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-xl transition-all duration-200 group"
            >
              <div className="flex items-center">
                <Users className="h-6 w-6 text-blue-600 mr-3" />
                <span className="font-medium text-gray-900">Manage Patients</span>
              </div>
              <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
            </button>
            
            <button
              onClick={() => navigate('/appointments')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 rounded-xl transition-all duration-200 group"
            >
              <div className="flex items-center">
                <Calendar className="h-6 w-6 text-green-600 mr-3" />
                <span className="font-medium text-gray-900">Appointments</span>
              </div>
              <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-green-600 group-hover:translate-x-1 transition-all" />
            </button>
            
            <button
              onClick={() => navigate('/payments')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-xl transition-all duration-200 group"
            >
              <div className="flex items-center">
                <DollarSign className="h-6 w-6 text-purple-600 mr-3" />
                <span className="font-medium text-gray-900">Financial Records</span>
              </div>
              <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
            </button>
            
            <button
              onClick={() => navigate('/analytics')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 rounded-xl transition-all duration-200 group"
            >
              <div className="flex items-center">
                <BarChart3 className="h-6 w-6 text-orange-600 mr-3" />
                <span className="font-medium text-gray-900">Analytics</span>
              </div>
              <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-orange-600 group-hover:translate-x-1 transition-all" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;