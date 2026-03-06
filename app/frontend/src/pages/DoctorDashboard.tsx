import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  Calendar, 
  Users, 
  FileText, 
  Clock, 
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  RefreshCw,
  History,
  Stethoscope,
  XCircle,
  LogOut,
  Activity,
  DollarSign,
  Timer,
  Ban,
  ClipboardList,
  Pill
} from 'lucide-react';
import apiService from '../services/api';

interface Appointment {
  _id: string;
  patient: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  appointmentDate: string;
  appointmentTime: string;
  status: string;
  reason: string;
  type: string;
}

interface MedicalRecord {
  _id: string;
  patient: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  title: string;
  description: string;
  recordType: string;
  diagnosis: string[];
  treatment: string;
  symptoms: string[];
  medications: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
  }>;
  status: string;
  createdAt: string;
}

interface Availability {
  _id: string;
  date: string;
  startTime?: string;
  endTime?: string;
  isAvailable?: boolean;
  isWorkingDay: boolean;
  workingHours: {
    start: string;
    end: string;
  };
  timeSlots?: Array<{
    startTime: string;
    endTime: string;
    isAvailable: boolean;
    maxPatients: number;
    currentPatients: number;
  }>;
  consultationFee?: number;
  appointmentDuration?: number;
}

const DoctorDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('appointments');
  const [recordFilter, setRecordFilter] = useState('all');

  // Load dashboard data on mount and when tab becomes visible
  useEffect(() => {
    let refreshInterval: NodeJS.Timeout | null = null;
    
    const loadData = async () => {
      try {
        await loadDashboardData();
      } catch (error) {
        console.error('Error in initial data load:', error);
      }
    };
    
    // Load immediately
    loadData();
    
    // Set up periodic refresh every 30 seconds, but only when tab is visible
    const setupRefresh = () => {
      if (document.visibilityState === 'visible') {
        if (refreshInterval) clearInterval(refreshInterval);
        refreshInterval = setInterval(() => {
          // Only refresh if tab is visible
          if (document.visibilityState === 'visible') {
            loadDashboardData().catch(err => {
              console.error('Error in periodic refresh:', err);
            });
          }
        }, 30000);
      }
    };
    
    // Setup refresh when tab becomes visible
    setupRefresh();
    document.addEventListener('visibilitychange', setupRefresh);
    
    // Listen for cross-tab data refresh events
    const handleDataRefresh = (event: CustomEvent) => {
      const refreshType = event.detail?.type;
      // Refresh relevant data based on type
      if (!refreshType || refreshType === 'appointments' || refreshType === 'all') {
        loadAppointments().catch(console.error);
      }
      if (!refreshType || refreshType === 'medical-records' || refreshType === 'all') {
        loadMedicalRecords().catch(console.error);
      }
      if (!refreshType || refreshType === 'all') {
        loadAvailability().catch(console.error);
      }
    };
    
    // Listen for auth sync events (user logged in/out in another tab)
    const handleAuthSync = () => {
      // Refresh data when auth changes in another tab
      loadDashboardData().catch(console.error);
    };
    
    window.addEventListener('data-refresh', handleDataRefresh as EventListener);
    window.addEventListener('auth-sync', handleAuthSync);
    
    return () => {
      if (refreshInterval) clearInterval(refreshInterval);
      document.removeEventListener('visibilitychange', setupRefresh);
      window.removeEventListener('data-refresh', handleDataRefresh as EventListener);
      window.removeEventListener('auth-sync', handleAuthSync);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      await Promise.all([
        loadAppointments(),
        loadMedicalRecords(),
        loadAvailability()
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load some dashboard data. Please refresh.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAppointments = async () => {
    try {
      const response = await apiService.getDoctorAppointments();
      const appointments = response.data?.appointments || response.data?.data?.appointments || response.data || [];
      setAppointments(Array.isArray(appointments) ? appointments : []);
    } catch (error) {
      console.error('Error loading appointments:', error);
      setAppointments([]); // Set empty array on error
    }
  };

  const loadMedicalRecords = async () => {
    try {
      const response = await apiService.getDoctorMedicalRecords();
      const records = response.data?.records || response.data?.data?.records || response.data || [];
      setMedicalRecords(Array.isArray(records) ? records : []);
    } catch (error) {
      console.error('Error loading medical records:', error);
      setMedicalRecords([]); // Set empty array on error
    }
  };

  const loadAvailability = async () => {
    try {
      const response = await apiService.getMySchedules();
      const schedules = response.data?.schedules || response.data?.data?.schedules || response.data || [];
      setAvailability(Array.isArray(schedules) ? schedules : []);
    } catch (error) {
      console.error('Error loading availability:', error);
      setAvailability([]); // Set empty array on error
    }
  };

  const [updatingAppointments, setUpdatingAppointments] = useState<Set<string>>(new Set());

  const handleAppointmentStatusUpdate = async (appointmentId: string, status: string) => {
    // Prevent duplicate updates (race condition protection)
    if (updatingAppointments.has(appointmentId)) {
      toast.info('Update already in progress. Please wait...');
      return;
    }

    try {
      setUpdatingAppointments(prev => new Set(prev).add(appointmentId));
      
      // Make the API call
      const response = await apiService.updateAppointmentStatus(appointmentId, { status });
      
      if (response.status === 'success') {
        toast.success(`Appointment ${status} successfully`);
        
        // Optimistic update - update local state immediately
        setAppointments(prev => prev.map(apt => 
          apt._id === appointmentId ? { ...apt, status } : apt
        ));
        
        // Trigger cross-tab refresh
        try {
          localStorage.setItem('data-refresh-trigger', JSON.stringify({
            type: 'appointments',
            timestamp: Date.now()
          }));
          // Clear it immediately (other tabs will catch it via storage event)
          setTimeout(() => localStorage.removeItem('data-refresh-trigger'), 100);
        } catch (e) {
          console.error('Error triggering cross-tab refresh:', e);
        }
        
        // Reload appointments in background to get fresh data
        loadAppointments().catch(err => {
          console.error('Error reloading appointments after update:', err);
          // If reload fails, revert optimistic update and reload from server
          loadDashboardData();
        });
      } else {
        throw new Error(response.message || 'Update failed');
      }
    } catch (error: any) {
      console.error('Error updating appointment status:', error);
      
      // Show detailed error message
      const errorMessage = error?.response?.data?.message || 
                          error?.message || 
                          'Failed to update appointment status. Please try again.';
      toast.error(errorMessage);
      
      // Reload data to ensure UI is in sync with server state
      try {
        await loadDashboardData();
      } catch (reloadError) {
        console.error('Error reloading dashboard after update failure:', reloadError);
        toast.warning('Data may be out of sync. Please refresh the page.');
      }
    } finally {
      setUpdatingAppointments(prev => {
        const newSet = new Set(prev);
        newSet.delete(appointmentId);
        return newSet;
      });
    }
  };

  const handleDeleteMedicalRecord = async (recordId: string) => {
    try {
      await apiService.deleteMedicalRecord(recordId);
      await loadMedicalRecords();
    } catch (error) {
      console.error('Error deleting medical record:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; icon: any }> = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      confirmed: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      completed: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
      cancelled: { color: 'bg-red-100 text-red-800', icon: XCircle },
      'in-progress': { color: 'bg-purple-100 text-purple-800', icon: Activity },
      'no-show': { color: 'bg-gray-100 text-gray-800', icon: Ban }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
      </span>
    );
  };

  const getRecordTypeBadge = (type: string) => {
    const typeColors: Record<string, string> = {
      consultation: 'bg-blue-100 text-blue-800',
      diagnosis: 'bg-purple-100 text-purple-800',
      prescription: 'bg-green-100 text-green-800',
      'lab-result': 'bg-orange-100 text-orange-800',
      imaging: 'bg-cyan-100 text-cyan-800',
      vaccination: 'bg-teal-100 text-teal-800',
      surgery: 'bg-red-100 text-red-800',
      emergency: 'bg-rose-100 text-rose-800'
    };
    const color = typeColors[type] || 'bg-gray-100 text-gray-800';
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
        {type.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase())}
      </span>
    );
  };

  const formatAppointmentType = (type: string) => {
    return type.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string | undefined) => {
    if (!timeString) return 'N/A';
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const isToday = (dateString: string) => {
    const d = new Date(dateString);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  };

  const todaysAppointments = appointments.filter(a => isToday(a.appointmentDate));
  const pendingAppointments = appointments.filter(a => a.status === 'pending');
  const confirmedAppointments = appointments.filter(a => a.status === 'confirmed');
  const completedAppointments = appointments.filter(a => a.status === 'completed');
  const allPatientIds = new Set([
    ...appointments.map(a => a.patient?._id).filter(Boolean),
    ...medicalRecords.map(r => r.patient?._id).filter(Boolean)
  ] as string[]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Stethoscope className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Welcome, Dr. {user?.firstName} {user?.lastName}
                </h1>
                <p className="text-gray-600 mt-1 text-lg">
                  {user?.specialization} - Manage your practice and patients
                </p>
                <div className="mt-4 flex items-center space-x-6 text-sm text-gray-500">
                  <span className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    {appointments.length} Appointments
                  </span>
                  <span className="flex items-center">
                    <FileText className="h-4 w-4 mr-1" />
                    {medicalRecords.length} Medical Records
                  </span>
                  <span className="flex items-center">
                    <Users className="h-4 w-4 mr-1" />
                    {allPatientIds.size} Patients
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center">
              <button
                onClick={logout}
                className="btn-primary bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 flex items-center"
                title="Logout"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Summary Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Today</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{todaysAppointments.length}</p>
              </div>
              <div className="h-12 w-12 bg-blue-50 rounded-xl flex items-center justify-center">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">{todaysAppointments.filter(a => a.status === 'confirmed').length} confirmed today</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Pending</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">{pendingAppointments.length}</p>
              </div>
              <div className="h-12 w-12 bg-yellow-50 rounded-xl flex items-center justify-center">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">Awaiting your confirmation</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Confirmed</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{confirmedAppointments.length}</p>
              </div>
              <div className="h-12 w-12 bg-green-50 rounded-xl flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">{completedAppointments.length} completed total</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Patients</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{allPatientIds.size}</p>
              </div>
              <div className="h-12 w-12 bg-purple-50 rounded-xl flex items-center justify-center">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">{medicalRecords.length} medical records</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'appointments', name: 'Appointments', icon: Calendar },
                { id: 'history', name: 'Historical Data', icon: History },
                { id: 'records', name: 'Medical Records', icon: FileText },
                { id: 'availability', name: 'My Availability', icon: Clock },
                { id: 'patients', name: 'Patients', icon: Users }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedTab(tab.id)}
                    className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                      selectedTab === tab.id
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-5 w-5 mr-2" />
                    {tab.name}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {/* Appointments Tab */}
            {selectedTab === 'appointments' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">Upcoming Appointments</h3>
                  <button
                    onClick={loadAppointments}
                    className="bg-gradient-to-r from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100 text-blue-700 font-medium py-2 px-4 rounded-lg border border-blue-200 transition-all duration-200 flex items-center"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {appointments.map((appointment) => (
                    <div key={appointment._id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {appointment.patient?.firstName} {appointment.patient?.lastName}
                          </h4>
                          <p className="text-sm text-gray-600">{appointment.patient?.email}</p>
                        </div>
                        {getStatusBadge(appointment.status)}
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
                          <span>{formatDate(appointment.appointmentDate)}</span>
                          {isToday(appointment.appointmentDate) && (
                            <span className="ml-2 px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">Today</span>
                          )}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                          {formatTime(appointment.appointmentTime)}
                        </div>
                        <div className="text-sm text-gray-600">
                          <strong>Reason:</strong> {appointment.reason}
                        </div>
                        <div className="text-sm text-gray-600">
                          <strong>Type:</strong> {formatAppointmentType(appointment.type)}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {appointment.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleAppointmentStatusUpdate(appointment._id, 'confirmed')}
                              disabled={updatingAppointments.has(appointment._id)}
                              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white text-sm px-4 py-2 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {updatingAppointments.has(appointment._id) ? 'Processing...' : 'Confirm'}
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm('Are you sure you want to cancel this appointment?')) {
                                  handleAppointmentStatusUpdate(appointment._id, 'cancelled');
                                }
                              }}
                              disabled={updatingAppointments.has(appointment._id)}
                              className="bg-white hover:bg-red-50 text-red-600 border border-red-200 text-sm px-3 py-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {appointment.status === 'confirmed' && (
                          <>
                            <button
                              onClick={() => handleAppointmentStatusUpdate(appointment._id, 'completed')}
                              disabled={updatingAppointments.has(appointment._id)}
                              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-sm px-4 py-2 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {updatingAppointments.has(appointment._id) ? 'Processing...' : 'Mark Complete'}
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm('Are you sure you want to cancel this confirmed appointment?')) {
                                  handleAppointmentStatusUpdate(appointment._id, 'cancelled');
                                }
                              }}
                              disabled={updatingAppointments.has(appointment._id)}
                              className="bg-white hover:bg-red-50 text-red-600 border border-red-200 text-sm px-3 py-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {appointments.length === 0 && (
                  <div className="text-center py-12">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No appointments scheduled</h3>
                    <p className="text-gray-600">Your upcoming appointments will appear here.</p>
                  </div>
                )}
              </div>
            )}

            {/* Historical Data Tab */}
            {selectedTab === 'history' && (() => {
              const pastAppointments = appointments
                .filter(a => a.status === 'completed' || a.status === 'cancelled')
                .sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime());
              const finalizedRecords = medicalRecords
                .filter(r => r.status === 'finalized' || r.status === 'archived')
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

              return (
                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium text-gray-900">Historical Data</h3>
                    <button
                      onClick={loadDashboardData}
                      className="bg-gradient-to-r from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100 text-blue-700 font-medium py-2 px-4 rounded-lg border border-blue-200 transition-all duration-200 flex items-center"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh
                    </button>
                  </div>

                  {/* Summary Banner */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                      <p className="text-sm text-green-700 font-medium">Completed Visits</p>
                      <p className="text-2xl font-bold text-green-800 mt-1">{pastAppointments.filter(a => a.status === 'completed').length}</p>
                    </div>
                    <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-xl p-4 border border-red-200">
                      <p className="text-sm text-red-700 font-medium">Cancelled</p>
                      <p className="text-2xl font-bold text-red-800 mt-1">{pastAppointments.filter(a => a.status === 'cancelled').length}</p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
                      <p className="text-sm text-blue-700 font-medium">Finalized Records</p>
                      <p className="text-2xl font-bold text-blue-800 mt-1">{finalizedRecords.length}</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-4 border border-purple-200">
                      <p className="text-sm text-purple-700 font-medium">Unique Patients Treated</p>
                      <p className="text-2xl font-bold text-purple-800 mt-1">
                        {new Set(pastAppointments.filter(a => a.status === 'completed').map(a => a.patient?._id).filter(Boolean)).size}
                      </p>
                    </div>
                  </div>

                  {/* Visual Analytics — basic charts */}
                  {pastAppointments.length > 0 || finalizedRecords.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {pastAppointments.length > 0 && (
                        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                          <h4 className="text-sm font-semibold text-gray-700 mb-4">Past Appointments Overview</h4>
                          <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={[
                                    { name: 'Completed', value: pastAppointments.filter(a => a.status === 'completed').length, color: '#22c55e' },
                                    { name: 'Cancelled', value: pastAppointments.filter(a => a.status === 'cancelled').length, color: '#ef4444' }
                                  ].filter(d => d.value > 0)}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={50}
                                  outerRadius={70}
                                  paddingAngle={2}
                                  label={({ name, value }) => `${name}: ${value}`}
                                  labelLine={false}
                                  dataKey="value"
                                >
                                  {[
                                    { name: 'Completed', value: pastAppointments.filter(a => a.status === 'completed').length, color: '#22c55e' },
                                    { name: 'Cancelled', value: pastAppointments.filter(a => a.status === 'cancelled').length, color: '#ef4444' }
                                  ].filter(d => d.value > 0).map((entry, i) => (
                                    <Cell key={`cell-${i}`} fill={entry.color} />
                                  ))}
                                </Pie>
                                <Tooltip formatter={(val: number) => [val, 'Count']} />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      )}
                      {finalizedRecords.length > 0 && (
                        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                          <h4 className="text-sm font-semibold text-gray-700 mb-4">Records by Category</h4>
                          <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={Object.entries(
                                  finalizedRecords.reduce<Record<string, number>>((acc, r) => {
                                    const t = r.recordType || 'other';
                                    acc[t] = (acc[t] || 0) + 1;
                                    return acc;
                                  }, {})
                                ).map(([name, count]) => ({
                                  name: name.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase()),
                                  count
                                })).sort((a, b) => b.count - a.count)}
                                layout="vertical"
                                margin={{ top: 5, right: 20, left: 80, bottom: 5 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                                <YAxis type="category" dataKey="name" width={75} tick={{ fontSize: 12 }} />
                                <Tooltip formatter={(val: number) => [val, 'Records']} />
                                <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Records" />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {/* Past Appointments Section */}
                  <div>
                    <h4 className="text-md font-semibold text-gray-800 mb-4 flex items-center">
                      <Calendar className="h-5 w-5 mr-2 text-gray-500" />
                      Past Appointments ({pastAppointments.length})
                    </h4>
                    {pastAppointments.length > 0 ? (
                      <div className="overflow-hidden rounded-xl border border-gray-200">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Patient</th>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date & Time</th>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Reason</th>
                              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Outcome</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-100">
                            {pastAppointments.map((apt) => (
                              <tr key={apt._id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-4 py-3">
                                  <p className="font-medium text-gray-900 text-sm">{apt.patient?.firstName} {apt.patient?.lastName}</p>
                                  <p className="text-xs text-gray-500">{apt.patient?.email}</p>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-700">
                                  <p>{formatDate(apt.appointmentDate)}</p>
                                  <p className="text-xs text-gray-500">{formatTime(apt.appointmentTime)}</p>
                                </td>
                                <td className="px-4 py-3 text-sm">{formatAppointmentType(apt.type)}</td>
                                <td className="px-4 py-3 text-sm text-gray-700 max-w-xs truncate">{apt.reason}</td>
                                <td className="px-4 py-3">{getStatusBadge(apt.status)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-center py-8 bg-gray-50 rounded-xl border border-gray-200">
                        <Calendar className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No completed or cancelled appointments yet.</p>
                      </div>
                    )}
                  </div>

                  {/* Finalized Medical Records Section */}
                  <div>
                    <h4 className="text-md font-semibold text-gray-800 mb-4 flex items-center">
                      <ClipboardList className="h-5 w-5 mr-2 text-gray-500" />
                      Finalized Medical Records ({finalizedRecords.length})
                    </h4>
                    {finalizedRecords.length > 0 ? (
                      <div className="space-y-4">
                        {finalizedRecords.map((record) => (
                          <div key={record._id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h5 className="font-semibold text-gray-900">
                                    {record.patient?.firstName} {record.patient?.lastName}
                                  </h5>
                                  {record.recordType && getRecordTypeBadge(record.recordType)}
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Finalized
                                  </span>
                                </div>
                                {record.title && (
                                  <p className="text-sm font-medium text-gray-600 mt-1">{record.title}</p>
                                )}
                                <p className="text-xs text-gray-400 mt-0.5">{formatDate(record.createdAt)}</p>
                              </div>
                            </div>

                            {record.diagnosis && record.diagnosis.length > 0 && (
                              <div className="mb-2">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Diagnosis</p>
                                <div className="flex flex-wrap gap-1">
                                  {record.diagnosis.map((d, i) => (
                                    <span key={i} className="inline-block bg-purple-50 text-purple-700 text-xs px-2 py-1 rounded-md border border-purple-200">
                                      {d}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {record.symptoms && record.symptoms.length > 0 && (
                              <div className="mb-2">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Symptoms</p>
                                <p className="text-sm text-gray-700">{record.symptoms.join(', ')}</p>
                              </div>
                            )}

                            {record.treatment && (
                              <div className="mb-2">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Treatment</p>
                                <p className="text-sm text-gray-700 line-clamp-2">{record.treatment}</p>
                              </div>
                            )}

                            {record.medications && record.medications.length > 0 && (
                              <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 flex items-center">
                                  <Pill className="h-3 w-3 mr-1" />
                                  Medications
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  {record.medications.map((med, i) => (
                                    <span key={i} className="inline-flex items-center bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-md border border-blue-200">
                                      {med.name} {med.dosage} &mdash; {med.frequency}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 bg-gray-50 rounded-xl border border-gray-200">
                        <FileText className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No finalized medical records yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Medical Records Tab */}
            {selectedTab === 'records' && (() => {
              const recordCategories = [
                { id: 'all', label: 'All Records', color: 'bg-gray-100 text-gray-800 border-gray-300' },
                { id: 'consultation', label: 'Consultations', color: 'bg-blue-100 text-blue-800 border-blue-300' },
                { id: 'diagnosis', label: 'Diagnoses', color: 'bg-purple-100 text-purple-800 border-purple-300' },
                { id: 'prescription', label: 'Prescriptions', color: 'bg-green-100 text-green-800 border-green-300' },
                { id: 'lab-result', label: 'Lab Results', color: 'bg-orange-100 text-orange-800 border-orange-300' },
                { id: 'imaging', label: 'Imaging', color: 'bg-cyan-100 text-cyan-800 border-cyan-300' },
                { id: 'vaccination', label: 'Vaccinations', color: 'bg-teal-100 text-teal-800 border-teal-300' },
                { id: 'emergency', label: 'Emergency', color: 'bg-rose-100 text-rose-800 border-rose-300' }
              ];

              const filteredRecords = recordFilter === 'all'
                ? medicalRecords
                : medicalRecords.filter(r => r.recordType === recordFilter);

              const categoryCounts: Record<string, number> = {};
              medicalRecords.forEach(r => {
                categoryCounts[r.recordType] = (categoryCounts[r.recordType] || 0) + 1;
              });

              return (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium text-gray-900">
                      Medical Records
                      <span className="ml-2 text-sm font-normal text-gray-500">
                        ({filteredRecords.length}{recordFilter !== 'all' ? ` of ${medicalRecords.length}` : ''})
                      </span>
                    </h3>
                    <button
                      onClick={() => navigate('/medical-records-management')}
                      className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center"
                    >
                      <Plus className="h-5 w-5 mr-2" />
                      Add Record
                    </button>
                  </div>

                  {/* Category Filter Tabs */}
                  <div className="flex flex-wrap gap-2">
                    {recordCategories.map((cat) => {
                      const count = cat.id === 'all' ? medicalRecords.length : (categoryCounts[cat.id] || 0);
                      if (cat.id !== 'all' && count === 0) return null;
                      const isActive = recordFilter === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setRecordFilter(cat.id)}
                          className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium border transition-all duration-200 ${
                            isActive
                              ? `${cat.color} shadow-sm ring-2 ring-offset-1 ring-current`
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          {cat.label}
                          <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs font-bold ${
                            isActive ? 'bg-white/60 text-current' : 'bg-gray-100 text-gray-500'
                          }`}>
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Record Cards */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {filteredRecords.map((record) => (
                      <div key={record._id} className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h4 className="font-medium text-gray-900">
                              {record.patient?.firstName} {record.patient?.lastName}
                            </h4>
                              {record.recordType && getRecordTypeBadge(record.recordType)}
                            </div>
                            {record.title && (
                              <p className="text-sm font-medium text-gray-700 truncate">{record.title}</p>
                            )}
                            <p className="text-xs text-gray-500 mt-0.5">
                              {formatDate(record.createdAt)}
                              {record.status && (
                                <span className={`ml-2 px-1.5 py-0.5 rounded text-xs font-medium ${
                                  record.status === 'finalized' ? 'bg-green-100 text-green-700' :
                                  record.status === 'archived' ? 'bg-gray-100 text-gray-600' :
                                  'bg-yellow-100 text-yellow-700'
                                }`}>
                                  {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="flex space-x-2 flex-shrink-0 ml-2">
                            <button 
                              onClick={() => navigate('/medical-records-management')}
                              className="text-primary-600 hover:text-primary-800"
                              title="Edit in Medical Records Management"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => {
                                if (window.confirm(`Delete medical record for ${record.patient?.firstName} ${record.patient?.lastName}? This action cannot be undone.`)) {
                                  handleDeleteMedicalRecord(record._id);
                                }
                              }}
                              className="text-red-600 hover:text-red-800"
                              title="Delete record"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2 text-sm text-gray-700">
                          {record.diagnosis && record.diagnosis.length > 0 && (
                            <div>
                              <strong>Diagnosis:</strong> {Array.isArray(record.diagnosis) ? record.diagnosis.join('; ') : record.diagnosis}
                            </div>
                          )}
                          {record.description && (
                            <div className="line-clamp-2">
                              <strong>Description:</strong> {record.description}
                            </div>
                          )}
                          {record.symptoms && record.symptoms.length > 0 && (
                            <div>
                              <strong>Symptoms:</strong> {record.symptoms.join(', ')}
                            </div>
                          )}
                          {record.treatment && (
                            <div className="line-clamp-2">
                              <strong>Treatment:</strong> {record.treatment}
                            </div>
                          )}
                          {record.medications && record.medications.length > 0 && (
                            <div>
                              <strong>Medications:</strong>{' '}
                              {record.medications.map(m => `${m.name} ${m.dosage}`).join(', ')}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {filteredRecords.length === 0 && medicalRecords.length > 0 && (
                    <div className="text-center py-12">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No {recordFilter.replace('-', ' ')} records</h3>
                      <p className="text-gray-600">
                        <button onClick={() => setRecordFilter('all')} className="text-blue-600 hover:underline">
                          View all records
                        </button>
                      </p>
                    </div>
                  )}

                  {medicalRecords.length === 0 && (
                    <div className="text-center py-12">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No medical records</h3>
                      <p className="text-gray-600">Start by adding medical records for your patients.</p>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Availability Tab */}
            {selectedTab === 'availability' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">My Availability</h3>
                  <button
                    onClick={() => navigate('/availability-management')}
                    className="btn-primary flex items-center"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Set Availability
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {availability.map((slot) => {
                    const isAvailable = slot.isWorkingDay || slot.isAvailable;
                    const availableSlotCount = slot.timeSlots?.filter(s => s.isAvailable && s.currentPatients < s.maxPatients).length || 0;
                    const totalSlotCount = slot.timeSlots?.length || 0;

                    return (
                      <div key={slot._id} className={`rounded-lg p-4 border ${isAvailable ? 'bg-gray-50 border-gray-200' : 'bg-red-50 border-red-200'}`}>
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-medium text-gray-900">
                              {formatDate(slot.date)}
                            </h4>
                            <p className={`text-sm ${isAvailable ? 'text-gray-600' : 'text-red-600'}`}>
                              {isAvailable ? 'Available' : 'Unavailable'}
                            </p>
                          </div>
                          {isAvailable ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Available
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              <XCircle className="w-3 h-3 mr-1" />
                              Off
                            </span>
                          )}
                        </div>

                        {isAvailable && (
                          <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                              {formatTime(slot.workingHours?.start || slot.startTime)} - {formatTime(slot.workingHours?.end || slot.endTime)}
                            </div>
                            {totalSlotCount > 0 && (
                              <div className="flex items-center">
                                <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
                                {availableSlotCount} of {totalSlotCount} slots open
                              </div>
                            )}
                            {slot.appointmentDuration && (
                              <div className="flex items-center">
                                <Timer className="h-4 w-4 mr-2 flex-shrink-0" />
                                {slot.appointmentDuration} min per appointment
                              </div>
                            )}
                            {slot.consultationFee != null && (
                              <div className="flex items-center">
                                <DollarSign className="h-4 w-4 mr-2 flex-shrink-0" />
                                ${slot.consultationFee} consultation fee
                              </div>
                            )}
                          </div>
                        )}

                        <div className="mt-3 flex space-x-2">
                          <button 
                            onClick={() => navigate('/availability-management')}
                            className="btn-outline text-sm px-3 py-1 flex items-center"
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {availability.length === 0 && (
                  <div className="text-center py-12">
                    <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No availability set</h3>
                    <p className="text-gray-600">Set your availability to start receiving appointments.</p>
                  </div>
                )}
              </div>
            )}

            {/* Patients Tab */}
            {selectedTab === 'patients' && (() => {
              const patientMap = new Map<string, { firstName: string; lastName: string; email?: string }>();
              appointments.forEach(a => {
                if (!patientMap.has(a.patient._id)) {
                  patientMap.set(a.patient._id, a.patient);
                }
              });
              medicalRecords.forEach(r => {
                if (!patientMap.has(r.patient._id)) {
                  patientMap.set(r.patient._id, r.patient);
                }
              });
              const uniquePatientIds = Array.from(patientMap.keys());

              return (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium text-gray-900">My Patients ({uniquePatientIds.length})</h3>
                    <button 
                      onClick={() => navigate('/medical-records-management')}
                      className="btn-primary flex items-center"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Record for Patient
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {uniquePatientIds.map((patientId) => {
                      const patient = patientMap.get(patientId);
                      const patientRecords = medicalRecords.filter(r => r.patient._id === patientId);
                      const patientAppointments = appointments.filter(a => a.patient._id === patientId);
                      const nextAppointment = patientAppointments
                        .filter(a => a.status === 'pending' || a.status === 'confirmed')
                        .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())[0];

                      return (
                        <div key={patientId} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="font-medium text-gray-900">
                                {patient?.firstName} {patient?.lastName}
                              </h4>
                              {(patient as any)?.email && (
                                <p className="text-sm text-gray-500">{(patient as any).email}</p>
                              )}
                            </div>
                            {patientRecords.length > 0 ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">Active</span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">New</span>
                            )}
                          </div>

                          <div className="space-y-2 mb-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <FileText className="h-4 w-4 mr-2" />
                              {patientRecords.length} Medical Record{patientRecords.length !== 1 ? 's' : ''}
                            </div>
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-2" />
                              {patientAppointments.length} Appointment{patientAppointments.length !== 1 ? 's' : ''}
                            </div>
                            {nextAppointment && (
                              <div className="flex items-center text-blue-600">
                                <Clock className="h-4 w-4 mr-2" />
                                Next: {formatDate(nextAppointment.appointmentDate)}
                              </div>
                            )}
                          </div>

                          <div className="flex space-x-2">
                            <button 
                              onClick={() => navigate('/medical-records-management')}
                              className="btn-outline text-sm px-3 py-1 flex items-center"
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Add Record
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {uniquePatientIds.length === 0 && (
                    <div className="text-center py-12">
                      <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No patients yet</h3>
                      <p className="text-gray-600">Your patients will appear here once you start seeing them.</p>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;