import React, { useState, useEffect } from 'react';
import { applicationsApi, opportunitiesApi } from '../services/api';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate } from '../utils/dateUtils';
import { Edit2, Trash2, Calendar, MapPin, Building, Plus, Search, Filter, LayoutGrid, List, CheckCircle, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const ALL_STATUSES = ['Saved', 'Applied', 'Under Review', 'Shortlisted', 'Assessment', 'Interview', 'Accepted', 'Offer', 'Rejected', 'Withdrawn'];

const Applications = () => {
  const [apps, setApps] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters & View mode
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState('board'); // 'board' or 'list'
  
  // Edit State
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  
  // Create Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newOppId, setNewOppId] = useState('');
  const [newStatus, setNewStatus] = useState('Applied');
  const [newNotes, setNewNotes] = useState('');
  const [submittingNew, setSubmittingNew] = useState(false);

  // Delete State
  const [deleteId, setDeleteId] = useState(null);

  const fetchApps = async () => {
    setLoading(true);
    try {
      const res = await applicationsApi.getAll();
      setApps(res.data.data);
    } catch (error) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const fetchOpportunities = async () => {
    try {
      const res = await opportunitiesApi.getAll({ limit: 100 });
      setOpportunities(res.data.data || []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchApps();
    fetchOpportunities();
  }, []);

  const handleUpdateStatus = async (id, newStatusVal) => {
    try {
      const res = await applicationsApi.update(id, { status: newStatusVal });
      toast.success(`Status updated to ${newStatusVal}`);
      // Update local state immediately
      setApps(prev => prev.map(a => a._id === id ? (res.data?.data || { ...a, status: newStatusVal }) : a));
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleUpdateDetails = async (id) => {
    try {
      const res = await applicationsApi.update(id, editForm);
      toast.success('Application updated');
      setEditingId(null);
      setApps(prev => prev.map(a => a._id === id ? (res.data?.data || { ...a, ...editForm }) : a));
    } catch (error) {
      toast.error('Failed to update application');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await applicationsApi.delete(deleteId);
      toast.success('Application removed');
      setApps(apps.filter(a => a._id !== deleteId));
    } catch (error) {
      toast.error('Failed to delete application');
    } finally {
      setDeleteId(null);
    }
  };

  const handleCreateApplication = async (e) => {
    e.preventDefault();
    if (!newOppId) {
      toast.error('Please select an opportunity');
      return;
    }

    setSubmittingNew(true);
    try {
      const res = await applicationsApi.create({
        opportunityId: newOppId,
        status: newStatus,
        notes: newNotes
      });
      toast.success('Application added to tracker!');
      setShowAddModal(false);
      setNewOppId('');
      setNewNotes('');
      fetchApps();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add application');
    } finally {
      setSubmittingNew(false);
    }
  };

  const startEdit = (app) => {
    setEditingId(app._id);
    setEditForm({
      status: app.status,
      notes: app.notes || '',
      nextAction: app.nextAction || '',
      nextActionDate: app.nextActionDate ? app.nextActionDate.split('T')[0] : '',
      interviewDate: app.interviewDate ? app.interviewDate.split('T')[0] : ''
    });
  };

  // Filtered applications
  const filteredApps = apps.filter(app => {
    const titleMatch = (app.opportunity?.title || '').toLowerCase().includes(searchTerm.toLowerCase());
    const companyMatch = (app.opportunity?.organization || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSearch = titleMatch || companyMatch;

    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Group by status for board view
  const activeStatuses = statusFilter === 'All' 
    ? ALL_STATUSES 
    : [statusFilter];

  const boardData = ALL_STATUSES.reduce((acc, status) => {
    acc[status] = filteredApps.filter(a => a.status === status);
    return acc;
  }, {});

  return (
    <div className="h-full flex flex-col animate-fade-in pb-8">
      <PageHeader 
        title="Application Tracker" 
        description="Track your job applications, monitor status updates, and stay on top of company response timelines."
        action={
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors shadow-sm"
          >
            <Plus size={18} /> Add Application
          </button>
        }
      />

      {/* Filter and View Controls */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex flex-1 gap-4 w-full md:w-auto">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Filter by company or role..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 text-sm outline-none"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-400 hidden sm:block" />
            <select 
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="All">All Statuses ({apps.length})</option>
              {ALL_STATUSES.map(s => {
                const count = apps.filter(a => a.status === s).length;
                return <option key={s} value={s}>{s} ({count})</option>;
              })}
            </select>
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg self-end md:self-auto">
          <button 
            onClick={() => setViewMode('board')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              viewMode === 'board' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <LayoutGrid size={14} /> Board
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              viewMode === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <List size={14} /> List View
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : apps.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-gray-200 text-center">
          <div className="w-16 h-16 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building size={32} />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">No applications tracked yet</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">Keep all your job applications organized in one place with real-time status tracking.</p>
          <div className="flex justify-center gap-3">
            <button 
              onClick={() => setShowAddModal(true)}
              className="px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700"
            >
              Add Your First Application
            </button>
            <Link to="/opportunities" className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200">
              Browse Opportunities
            </Link>
          </div>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center">
          <p className="text-gray-500 mb-4">No applications match your search or filter criteria.</p>
          <button 
            onClick={() => { setSearchTerm(''); setStatusFilter('All'); }}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200"
          >
            Clear Filters
          </button>
        </div>
      ) : viewMode === 'list' ? (
        /* List / Table View */
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Role & Company</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Applied Date</th>
                  <th className="py-3.5 px-4">Next Step</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredApps.map(app => (
                  <tr key={app._id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-bold text-gray-900">{app.opportunity?.title || 'Unknown Role'}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                        <Building size={13} className="text-gray-400" />
                        <span className="font-medium">{app.opportunity?.organization || 'Unknown Company'}</span>
                        {app.opportunity?.location && (
                          <>
                            <span className="text-gray-300">•</span>
                            <MapPin size={12} className="text-gray-400" />
                            <span>{app.opportunity.location}</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <select 
                        value={app.status}
                        onChange={e => handleUpdateStatus(app._id, e.target.value)}
                        className="text-xs font-semibold rounded-full px-3 py-1 border bg-white shadow-sm outline-none cursor-pointer focus:ring-2 focus:ring-primary-500"
                      >
                        {ALL_STATUSES.map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-4 px-4 text-xs text-gray-600">
                      {formatDate(app.appliedDate) || 'Not set'}
                    </td>
                    <td className="py-4 px-4 text-xs">
                      {app.nextAction ? (
                        <span className="inline-block px-2.5 py-1 bg-orange-50 text-orange-800 rounded-md font-medium border border-orange-100">
                          {app.nextAction}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => startEdit(app)} className="p-1.5 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-gray-100" title="Edit">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => setDeleteId(app._id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-gray-100" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Board / Kanban View */
        <div className="flex-1 overflow-x-auto pb-4">
          <div className="flex gap-6 min-w-max h-full items-start">
            {activeStatuses.map(status => {
              const columnApps = boardData[status] || [];
              
              return (
                <div key={status} className="w-80 flex flex-col max-h-full bg-gray-100/60 rounded-2xl p-4 border border-gray-200/50">
                  <div className="flex justify-between items-center mb-4 px-1">
                    <h3 className="font-display font-bold text-gray-900 text-sm flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary-500"></span>
                      {status}
                    </h3>
                    <span className="text-xs font-bold bg-white text-gray-600 px-2.5 py-0.5 rounded-full shadow-sm border border-gray-200">
                      {columnApps.length}
                    </span>
                  </div>
                  
                  <div className="space-y-4 overflow-y-auto pr-1 flex-1 custom-scrollbar min-h-[150px]">
                    {columnApps.length === 0 ? (
                      <div className="text-xs text-gray-400 text-center py-8 border-2 border-dashed border-gray-200 rounded-xl">
                        No {status} apps
                      </div>
                    ) : (
                      columnApps.map(app => (
                        <div key={app._id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 group hover:border-primary-300 hover:shadow-card-hover transition-all">
                          {editingId === app._id ? (
                            <div className="space-y-3">
                              <select 
                                value={editForm.status} 
                                onChange={e => setEditForm({...editForm, status: e.target.value})}
                                className="w-full text-xs font-semibold p-2 border rounded-md"
                              >
                                {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                              <input 
                                type="text" 
                                placeholder="Next Action (e.g. Technical Round)"
                                value={editForm.nextAction} 
                                onChange={e => setEditForm({...editForm, nextAction: e.target.value})}
                                className="w-full text-xs p-2 border rounded-md"
                              />
                              <textarea 
                                placeholder="Notes..."
                                value={editForm.notes}
                                onChange={e => setEditForm({...editForm, notes: e.target.value})}
                                className="w-full text-xs p-2 border rounded-md"
                                rows="2"
                              ></textarea>
                              <div className="flex gap-2">
                                <button onClick={() => handleUpdateDetails(app._id)} className="flex-1 text-xs bg-primary-600 text-white py-1.5 rounded font-medium">Save</button>
                                <button onClick={() => setEditingId(null)} className="flex-1 text-xs bg-gray-100 text-gray-700 py-1.5 rounded font-medium">Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-gray-900 text-sm line-clamp-2" title={app.opportunity?.title}>
                                  {app.opportunity?.title || 'Job Opportunity'}
                                </h4>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button onClick={() => startEdit(app)} className="text-gray-400 hover:text-primary-600 p-1" title="Edit"><Edit2 size={14} /></button>
                                  <button onClick={() => setDeleteId(app._id)} className="text-gray-400 hover:text-red-600 p-1" title="Delete"><Trash2 size={14} /></button>
                                </div>
                              </div>

                              {/* Company Name */}
                              <div className="text-xs font-medium text-gray-600 mb-3 flex items-center gap-1.5">
                                <Building size={13} className="text-gray-400 shrink-0" /> 
                                <span className="truncate">{app.opportunity?.organization || 'Company'}</span>
                              </div>
                              
                              {app.nextAction && (
                                <div className="bg-orange-50 text-orange-800 text-xs p-2 rounded-lg mb-3 font-medium border border-orange-100">
                                  Next: {app.nextAction}
                                </div>
                              )}
                              
                              {app.notes && (
                                <p className="text-xs text-gray-500 line-clamp-2 mb-3 bg-gray-50 p-2 rounded italic">
                                  "{app.notes}"
                                </p>
                              )}

                              <div className="flex justify-between items-center text-[11px] text-gray-400 mt-3 border-t border-gray-100 pt-2">
                                <div className="flex items-center gap-1">
                                  <Calendar size={12} className="text-gray-400" />
                                  <span>{formatDate(app.appliedDate) || 'Applied Date: N/A'}</span>
                                </div>
                                <select 
                                  value={app.status}
                                  onChange={e => handleUpdateStatus(app._id, e.target.value)}
                                  className="text-[11px] font-semibold rounded-full px-2 py-0.5 border bg-white shadow-xs outline-none cursor-pointer"
                                >
                                  {ALL_STATUSES.map(s => (
                                    <option key={s} value={s}>{s}</option>
                                  ))}
                                </select>
                              </div>
                            </>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add New Application Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-scale-in">
            <h3 className="text-xl font-display font-bold text-gray-900 mb-4">Add Application to Tracker</h3>
            <form onSubmit={handleCreateApplication} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Opportunity *</label>
                <select 
                  value={newOppId} 
                  onChange={e => setNewOppId(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">-- Select Opportunity --</option>
                  {opportunities.map(opp => (
                    <option key={opp._id || opp.id} value={opp._id || opp.id}>
                      {opp.title} - {opp.organization}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Status</label>
                <select 
                  value={newStatus}
                  onChange={e => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                <textarea 
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  placeholder="e.g. Submitted resume on company career page"
                  rows="3"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-primary-500"
                ></textarea>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium text-sm hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submittingNew}
                  className="flex-1 py-2.5 bg-primary-600 text-white rounded-lg font-medium text-sm hover:bg-primary-700 disabled:opacity-50"
                >
                  {submittingNew ? 'Saving...' : 'Add Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Dialog */}
      <ConfirmDialog 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Application"
        message="Are you sure you want to remove this application from your tracker? This action cannot be undone."
        isDestructive={true}
        confirmText="Delete"
      />
    </div>
  );
};

export default Applications;
