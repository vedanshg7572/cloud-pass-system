import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import { TableSkeleton } from '../components/ui/Skeleton.jsx';
import {
  Users,
  Ticket,
  DollarSign,
  ClipboardList,
  Search,
  Filter,
  Check,
  X,
  Trash2,
  AlertOctagon,
  Download,
  Activity,
  FileText,
  UserX,
  UserCheck,
} from 'lucide-react';

export const AdminDashboard = () => {
  const { showToast } = useContext(AuthContext);
  
  // Dashboard Metrics
  const [metrics, setMetrics] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);

  // Tab state: 'analytics' | 'applications' | 'users'
  const [activeTab, setActiveTab] = useState('analytics');

  // Applications list states
  const [applications, setApplications] = useState([]);
  const [appLoading, setAppLoading] = useState(true);
  const [appPage, setAppPage] = useState(1);
  const [appTotalPages, setAppTotalPages] = useState(1);
  const [appSearch, setAppSearch] = useState('');
  const [appStatus, setAppStatus] = useState('');
  
  // Users list states
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersPage, setUsersPage] = useState(1);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [usersSearch, setUsersSearch] = useState('');

  // Reject Modal State
  const [rejectingApp, setRejectingApp] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectLoading, setRejectLoading] = useState(false);

  // Approve Loading State tracker (contains ID of app processing)
  const [approvingId, setApprovingId] = useState(null);

  // Fetch Dashboard Stats & logs
  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const res = await api.get('/admin/analytics');
      if (res.data.success) {
        setMetrics(res.data.analytics);
        setLogs(res.data.analytics.recentActivity || []);
      }
    } catch (error) {
      console.error('Failed to load dashboard metrics:', error.message);
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch Applications Queue
  const fetchApplications = async () => {
    setAppLoading(true);
    try {
      const res = await api.get('/admin/applications', {
        params: {
          page: appPage,
          limit: 8,
          search: appSearch,
          status: appStatus,
        },
      });
      if (res.data.success) {
        setApplications(res.data.applications);
        setAppTotalPages(res.data.pagination.pages || 1);
      }
    } catch (error) {
      showToast('Error loading applications', 'error');
    } finally {
      setAppLoading(false);
    }
  };

  // Fetch Passenger Accounts
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const res = await api.get('/admin/users', {
        params: {
          page: usersPage,
          limit: 8,
          search: usersSearch,
          role: 'passenger',
        },
      });
      if (res.data.success) {
        setUsers(res.data.users);
        setUsersTotalPages(res.data.pagination.pages || 1);
      }
    } catch (error) {
      showToast('Error loading user index', 'error');
    } finally {
      setUsersLoading(false);
    }
  };

  // Trigger loads based on tab
  useEffect(() => {
    if (activeTab === 'analytics') fetchStats();
    if (activeTab === 'applications') fetchApplications();
    if (activeTab === 'users') fetchUsers();
  }, [activeTab, appPage, appSearch, appStatus, usersPage, usersSearch]);

  // Approve application callback
  const handleApprove = async (appId) => {
    setApprovingId(appId);
    try {
      const res = await api.put(`/admin/applications/${appId}/approve`);
      if (res.data.success) {
        showToast('Bus pass approved, document generated!', 'success');
        fetchApplications();
      }
    } catch (error) {
      showToast(error.response?.data?.message || 'Approve action failed', 'error');
    } finally {
      setApprovingId(null);
    }
  };

  // Reject application callback
  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) return;

    setRejectLoading(true);
    try {
      const res = await api.put(`/admin/applications/${rejectingApp._id}/reject`, {
        reason: rejectReason,
      });
      if (res.data.success) {
        showToast('Application rejected', 'info');
        setRejectingApp(null);
        setRejectReason('');
        fetchApplications();
      }
    } catch (error) {
      showToast(error.response?.data?.message || 'Reject action failed', 'error');
    } finally {
      setRejectLoading(false);
    }
  };

  // Delete fake application callback
  const handleDelete = async (appId) => {
    if (!window.confirm('Are you sure you want to permanently delete this pass log?')) return;
    try {
      const res = await api.delete(`/admin/applications/${appId}`);
      if (res.data.success) {
        showToast('Application record deleted', 'success');
        fetchApplications();
      }
    } catch (error) {
      showToast('Delete operation failed', 'error');
    }
  };

  // Suspend/Unsuspend Passenger callback
  const handleSuspendToggle = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/suspend`);
      if (res.data.success) {
        showToast(res.data.message, 'success');
        fetchUsers();
      }
    } catch (error) {
      showToast('Toggle suspension failed', 'error');
    }
  };

  // Export CSV Reports locally (CSV Exporter Utility)
  const exportToCSV = (dataList, filenamePrefix) => {
    if (dataList.length === 0) {
      showToast('No records available to export', 'warning');
      return;
    }
    
    // Define headers dynamically based on types
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (filenamePrefix === 'applications') {
      csvContent += "Pass ID,Passenger,Email,Type,Route,Duration,Price,Status,Valid From,Valid To\n";
      dataList.forEach((row) => {
        csvContent += `"${row.passId}","${row.user?.name || 'Deleted'}","${row.user?.email || ''}","${row.passType}","${row.route}","${row.duration}",$${row.price},"${row.status}","${row.validFrom || ''}","${row.validTo || ''}"\n`;
      });
    } else {
      csvContent += "Name,Email,Role,Status,Verified,Joined Date\n";
      dataList.forEach((row) => {
        csvContent += `"${row.name}","${row.email}","${row.role}","${row.status}","${row.isVerified}","${row.createdAt}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filenamePrefix}_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Report CSV downloaded!', 'success');
  };

  return (
    <div className="flex flex-col gap-8 text-left">
      {/* Header section with report downloads */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            Administrative Console
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Review applicant documents, toggle pass state bounds, manage users, and view statistics.
          </p>
        </div>

        {/* Tab-specific quick action buttons */}
        <div className="flex gap-3">
          {activeTab === 'applications' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportToCSV(applications, 'applications')}
              className="text-xs"
            >
              <Download className="w-4 h-4 mr-1.5" />
              Export Queue CSV
            </Button>
          )}
          {activeTab === 'users' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportToCSV(users, 'users')}
              className="text-xs"
            >
              <Download className="w-4 h-4 mr-1.5" />
              Export Users CSV
            </Button>
          )}
        </div>
      </div>

      {/* Tabs headers */}
      <div className="flex border-b border-slate-200 dark:border-slate-800/60 gap-4 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`pb-3 border-b-2 px-1 transition-all ${
            activeTab === 'analytics'
              ? 'border-indigo-600 text-indigo-650 dark:text-indigo-400'
              : 'border-transparent text-slate-450 hover:text-slate-700'
          }`}
        >
          Overview Statistics
        </button>
        <button
          onClick={() => {
            setActiveTab('applications');
            setAppPage(1);
          }}
          className={`pb-3 border-b-2 px-1 transition-all ${
            activeTab === 'applications'
              ? 'border-indigo-600 text-indigo-650 dark:text-indigo-400'
              : 'border-transparent text-slate-450 hover:text-slate-700'
          }`}
        >
          Applications Queue
        </button>
        <button
          onClick={() => {
            setActiveTab('users');
            setUsersPage(1);
          }}
          className={`pb-3 border-b-2 px-1 transition-all ${
            activeTab === 'users'
              ? 'border-indigo-600 text-indigo-650 dark:text-indigo-400'
              : 'border-transparent text-slate-450 hover:text-slate-700'
          }`}
        >
          Passenger Registry
        </button>
      </div>

      {/* ================= TAB CONTENT 1: OVERVIEW STATISTICS ================= */}
      {activeTab === 'analytics' && (
        <div className="flex flex-col gap-8">
          {loadingStats ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : (
            <>
              {/* Stat cards row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <span className="text-xxs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      Passenger Registries
                    </span>
                    <span className="text-2xl font-black text-slate-800 dark:text-slate-100">
                      {metrics?.totalUsers || 0}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-650 dark:text-blue-400 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <span className="text-xxs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      Active Bus Passes
                    </span>
                    <span className="text-2xl font-black text-slate-800 dark:text-slate-100">
                      {metrics?.activePasses || 0}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-650 dark:text-emerald-400 flex items-center justify-center">
                    <Ticket className="w-5 h-5" />
                  </div>
                </div>

                <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <span className="text-xxs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      Pending Reviews
                    </span>
                    <span className="text-2xl font-black text-slate-800 dark:text-slate-100">
                      {metrics?.pendingPasses || 0}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-650 dark:text-amber-450 flex items-center justify-center">
                    <ClipboardList className="w-5 h-5" />
                  </div>
                </div>

                <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <span className="text-xxs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                      Cumulative Revenue
                    </span>
                    <span className="text-2xl font-black text-slate-850 dark:text-slate-105">
                      ${(metrics?.totalRevenue || 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-400 flex items-center justify-center">
                    <DollarSign className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Distribution metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Pass Type Dist card */}
                <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col gap-4">
                  <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
                    Pass Type Allocations
                  </h3>
                  <div className="flex flex-col gap-4.5 py-2 text-xs">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between font-semibold">
                        <span>Student Passes</span>
                        <span className="font-bold">{metrics?.passDistribution?.student || 0}</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full"
                          style={{
                            width: `${
                              ((metrics?.passDistribution?.student || 0) /
                                (metrics?.totalPasses || 1)) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between font-semibold">
                        <span>Commuter General Passes</span>
                        <span className="font-bold">{metrics?.passDistribution?.general || 0}</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{
                            width: `${
                              ((metrics?.passDistribution?.general || 0) /
                                (metrics?.totalPasses || 1)) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between font-semibold">
                        <span>Senior Citizen Passes</span>
                        <span className="font-bold">{metrics?.passDistribution?.senior || 0}</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-850 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-500 rounded-full"
                          style={{
                            width: `${
                              ((metrics?.passDistribution?.senior || 0) /
                                (metrics?.totalPasses || 1)) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Audit Logs events */}
                <div className="md:col-span-2 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col gap-4">
                  <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
                    <span>Recent Administrative Logs</span>
                    <Activity className="w-4.5 h-4.5 text-slate-400" />
                  </h3>
                  
                  <div className="max-h-[220px] overflow-y-auto pr-1 flex flex-col gap-3">
                    {logs.length > 0 ? (
                      logs.map((log) => (
                        <div key={log._id} className="flex items-start justify-between text-xs py-2.5 border-b border-slate-100 dark:border-slate-800/40 last:border-0">
                          <div className="flex flex-col gap-1 max-w-[70%]">
                            <span className="font-semibold text-slate-750 dark:text-slate-350 truncate">
                              {log.details}
                            </span>
                            <span className="text-xxs text-slate-400">
                              By: {log.user?.email || 'System / Anonymous'} • IP: {log.ipAddress || 'Internal'}
                            </span>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className="px-2 py-0.5 rounded text-xxs font-extrabold bg-slate-100 dark:bg-slate-800/80 uppercase">
                              {log.action}
                            </span>
                            <span className="text-xxs text-slate-400">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <span className="text-xxs text-slate-400 text-center py-6">No logs available.</span>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ================= TAB CONTENT 2: APPLICATIONS QUEUE ================= */}
      {activeTab === 'applications' && (
        <div className="flex flex-col gap-6">
          {/* Filters bar */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/40">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search Pass ID, User..."
                value={appSearch}
                onChange={(e) => {
                  setAppSearch(e.target.value);
                  setAppPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={appStatus}
                onChange={(e) => {
                  setAppStatus(e.target.value);
                  setAppPage(1);
                }}
                className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-100 rounded-xl focus:outline-none"
              >
                <option value="">All Applications Status</option>
                <option value="pending">Pending Review</option>
                <option value="approved">Approved / Active</option>
                <option value="rejected">Rejected Applications</option>
                <option value="expired">Expired Passes</option>
              </select>
            </div>
          </div>

          {/* Queue Index Table */}
          {appLoading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : (
            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900/20 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-500">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="px-6 py-4">Applicant</th>
                      <th className="px-6 py-4">Pass Details</th>
                      <th className="px-6 py-4">Verification Doc</th>
                      <th className="px-6 py-4">Fare</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 bg-white dark:bg-slate-900/10">
                    {applications.length > 0 ? (
                      applications.map((app) => (
                        <tr key={app._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20">
                          {/* User specs */}
                          <td className="px-6 py-4">
                            <div className="flex flex-col gap-0.5">
                              <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {app.user?.name || 'Deleted Passenger'}
                              </span>
                              <span className="text-xxs text-slate-400">{app.user?.email || 'N/A'}</span>
                            </div>
                          </td>

                          {/* Pass info */}
                          <td className="px-6 py-4">
                            <div className="flex flex-col gap-0.5 text-xs text-slate-700 dark:text-slate-350">
                              <span className="font-bold">{app.passId}</span>
                              <span className="capitalize">
                                {app.passType} Pass • {app.duration}
                              </span>
                              <span className="text-xxs text-slate-400">Route: {app.route}</span>
                            </div>
                          </td>

                          {/* Verification Doc */}
                          <td className="px-6 py-4">
                            {app.user?.verificationDoc ? (
                              <a
                                href={app.user.verificationDoc}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xxs font-bold text-indigo-650 hover:underline bg-indigo-50 dark:bg-indigo-950/20 px-2 py-1 rounded"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                Inspect ID Document
                              </a>
                            ) : (
                              <span className="text-xxs text-rose-500 font-semibold uppercase">Missing Doc</span>
                            )}
                          </td>

                          {/* Fare Price */}
                          <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-300">
                            ${app.price.toFixed(2)}
                          </td>

                          {/* Status Badge */}
                          <td className="px-6 py-4">
                            <Badge status={app.status} />
                          </td>

                          {/* Actions button */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {app.status === 'pending' && (
                                <>
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => handleApprove(app._id)}
                                    loading={approvingId === app._id}
                                    className="p-1.5 rounded-lg text-emerald-600 hover:text-white bg-emerald-50 dark:bg-emerald-950/20"
                                    title="Approve & Generate Pass"
                                  >
                                    <Check className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setRejectingApp(app)}
                                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 hover:border-rose-200 dark:hover:bg-rose-950/20 border-slate-200 dark:border-slate-800"
                                    title="Reject Pass Application"
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDelete(app._id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 border-slate-200 dark:border-slate-800"
                                title="Delete application log"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center py-12 text-xs text-slate-400">
                          No pass applications pending review.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Paginations block */}
              {appTotalPages > 1 && (
                <div className="flex justify-between items-center px-6 py-4 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/20">
                  <span className="text-xs text-slate-400">
                    Page {appPage} of {appTotalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={appPage === 1}
                      onClick={() => setAppPage(appPage - 1)}
                      className="text-xs py-1"
                    >
                      Prev
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={appPage === appTotalPages}
                      onClick={() => setAppPage(appPage + 1)}
                      className="text-xs py-1"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB CONTENT 3: PASSENGER REGISTRY ================= */}
      {activeTab === 'users' && (
        <div className="flex flex-col gap-6">
          {/* Filters bar */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/40">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search passenger name, email..."
                value={usersSearch}
                onChange={(e) => {
                  setUsersSearch(e.target.value);
                  setUsersPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* User list table */}
          {usersLoading ? (
            <TableSkeleton rows={5} cols={4} />
          ) : (
            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900/20 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-500">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="px-6 py-4">Passenger</th>
                      <th className="px-6 py-4">Verification Status</th>
                      <th className="px-6 py-4">Account Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60 bg-white dark:bg-slate-900/10">
                    {users.length > 0 ? (
                      users.map((passenger) => (
                        <tr key={passenger._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20">
                          {/* User specs */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={passenger.profileAvatar || 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg'}
                                alt={passenger.name}
                                className="w-8 h-8 rounded-lg object-cover border border-slate-100"
                              />
                              <div className="flex flex-col">
                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                  {passenger.name}
                                </span>
                                <span className="text-xxs text-slate-400">{passenger.email}</span>
                              </div>
                            </div>
                          </td>

                          {/* Profile verified badge */}
                          <td className="px-6 py-4">
                            <Badge status={passenger.isVerified ? 'success' : 'pending'} />
                          </td>

                          {/* Suspension status badge */}
                          <td className="px-6 py-4">
                            <Badge status={passenger.status === 'suspended' ? 'suspended' : 'active'} />
                          </td>

                          {/* Toggle suspension action button */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleSuspendToggle(passenger._id)}
                                className={`text-xs py-1.5 flex items-center gap-1.5 ${
                                  passenger.status === 'suspended'
                                    ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
                                    : 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20'
                                }`}
                              >
                                {passenger.status === 'suspended' ? (
                                  <>
                                    <UserCheck className="w-3.5 h-3.5" />
                                    Unsuspend
                                  </>
                                ) : (
                                  <>
                                    <UserX className="w-3.5 h-3.5" />
                                    Suspend User
                                  </>
                                )}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="text-center py-12 text-xs text-slate-400">
                          No passenger accounts registered.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Paginations block */}
              {usersTotalPages > 1 && (
                <div className="flex justify-between items-center px-6 py-4 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/20">
                  <span className="text-xs text-slate-400">
                    Page {usersPage} of {usersTotalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={usersPage === 1}
                      onClick={() => setUsersPage(usersPage - 1)}
                      className="text-xs py-1"
                    >
                      Prev
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={usersPage === usersTotalPages}
                      onClick={() => setUsersPage(usersPage + 1)}
                      className="text-xs py-1"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================= MODAL: REJECT REMARKS ================= */}
      <Modal
        isOpen={!!rejectingApp}
        onClose={() => {
          setRejectingApp(null);
          setRejectReason('');
        }}
        title="Reject Pass Application"
      >
        <form onSubmit={handleRejectSubmit} className="flex flex-col gap-4 text-left">
          <div className="p-3 text-xxs font-semibold bg-rose-50 border border-rose-150 text-rose-800 rounded-xl flex gap-2 dark:bg-rose-950/20 dark:border-rose-900/50 dark:text-rose-455">
            <AlertOctagon className="w-5 h-5 flex-shrink-0" />
            <span>
              Rejecting this pass sends an email alert to {rejectingApp?.user?.email || 'the applicant'} with the reason.
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase">
              Specify Rejection Remarks
            </label>
            <textarea
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Identity document uploaded is blurry/unclear. Please re-upload an official student ID card."
              rows="4"
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-xs transition-all"
            />
          </div>

          <div className="flex justify-end gap-3 mt-2 border-t border-slate-100 dark:border-slate-800 pt-3">
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                setRejectingApp(null);
                setRejectReason('');
              }}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button variant="danger" type="submit" loading={rejectLoading} className="text-xs">
              Confirm Rejection
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
