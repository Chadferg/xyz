/**
 * Form Completion Page Component
 * Manages form templates and completion tracking
 */

import React, { useState, useEffect, useCallback } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import { createDocumentChatbot } from '@components/chatbots/chatbotService.js';

// Import page-specific CSS
import "../css/02400-form-completion.css";

const FormCompletionPage = () => {
  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [forms, setForms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Modal states
  const [showAddFormModal, setShowAddFormModal] = useState(false);
  const [showEditFormModal, setShowEditFormModal] = useState(false);
  const [showFormDetailModal, setShowFormDetailModal] = useState(false);
  const [selectedForm, setSelectedForm] = useState(null);

  // Form creation/edit states
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    template_type: 'completion',
    status: 'pending'
  });

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  // Sort state
  const [sortField, setSortField] = useState("created_at");
  const [sortDirection, setSortDirection] = useState("desc");

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  // Initialize Supabase and get current user
  useEffect(() => {
    let isMounted = true;
    const initializeAuth = async () => {
      try {
        console.log("[FormCompletion] Initializing Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === "function" && isMounted) {
          setSupabaseClient(client);

          // Get current user session
          const {
            data: { session },
            error: sessionError,
          } = await client.auth.getSession();
          if (sessionError) {
            console.error("[FormCompletion] Error getting session:", sessionError);
            return;
          }

          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log("[FormCompletion] Current user:", session.user.id);
          }
        }
      } catch (error) {
        console.error("[FormCompletion] Error initializing Supabase:", error);
      }
    };
    initializeAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        console.log("[FormCompletion] Initializing settings manager...");
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[FormCompletion] Error initializing settings:", err);
      }
    };
    initSettings();
  }, []);

  // Fetch forms data from Supabase
  const fetchForms = useCallback(async () => {
    if (!supabaseClient) {
      console.log("[FormCompletion] Supabase client not ready, showing empty state");
      setForms([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log("[FormCompletion] Fetching form completions from Supabase...");

      const { data, error } = await supabaseClient
        .from('form_completions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("[FormCompletion] Supabase error:", error);
        throw new Error(error.message);
      }

      // Transform the data to match expected format
      const transformedForms = data.map(form => ({
        id: form.id,
        title: form.title || 'Untitled Form',
        description: form.description || '',
        template_type: form.template_type || 'completion',
        status: form.status || 'pending',
        created_at: form.created_at,
        updated_at: form.updated_at,
        completed_date: form.completed_date,
        assigned_to: form.assigned_to,
        priority: form.priority || 'normal'
      }));

      setForms(transformedForms);
      console.log("[FormCompletion] Total forms loaded:", transformedForms.length);
    } catch (error) {
      console.error("[FormCompletion] Error fetching forms:", error);
      setError("Failed to load form completions. Please try again.");
      setForms([]);
    } finally {
      setIsLoading(false);
    }
  }, [supabaseClient, currentUser]);

  // Fetch forms when dependencies are ready
  useEffect(() => {
    fetchForms();
  }, [fetchForms]);

  // Filter and sort forms
  const filteredAndSortedForms = forms
    .filter((form) => {
      const matchesSearch =
        searchTerm === "" ||
        form.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        form.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === "all" || form.status === statusFilter;
      const matchesType = typeFilter === "all" || form.template_type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    })
    .sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle date fields
      if (sortField === "created_at" || sortField === "updated_at" || sortField === "completed_date") {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      // Handle string fields
      if (typeof aValue === "string") {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortDirection === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  // Calculate statistics
  const stats = {
    totalForms: forms.length,
    completedForms: forms.filter((f) => f.status === "completed").length,
    pendingForms: forms.filter((f) => f.status === "pending").length,
    inProgressForms: forms.filter((f) => f.status === "in_progress").length,
    urgentForms: forms.filter((f) => f.priority === "urgent").length,
  };

  // Handle form actions
  const handleFormAction = async (form, action) => {
    try {
      console.log(`[FormCompletion] ${action} form:`, form.id);

      if (!supabaseClient) {
        setForms((prev) =>
          prev.map((f) =>
            f.id === form.id
              ? {
                  ...f,
                  status: action,
                  updated_at: new Date().toISOString().split('T')[0],
                }
              : f
          )
        );
        return;
      }

      const updateData = {
        status: action,
        updated_at: new Date().toISOString()
      };

      if (action === 'completed') {
        updateData.completed_date = new Date().toISOString();
      }

      const { error } = await supabaseClient
        .from('form_completions')
        .update(updateData)
        .eq('id', form.id);

      if (error) {
        throw new Error(error.message);
      }

      setForms((prev) =>
        prev.map((f) =>
          f.id === form.id
            ? { ...f, ...updateData }
            : f
        )
      );

      addToast({
        title: `Form ${action}`,
        message: `Form has been ${action}`,
        variant: action === "completed" ? "success" : action === "pending" ? "info" : "warning",
      });

      setTimeout(() => {
        fetchForms();
      }, 1000);

    } catch (error) {
      console.error(`[FormCompletion] Error ${action} form:`, error);
      addToast({
        title: "Error",
        message: `Failed to ${action} form. Please try again.`,
        variant: "danger",
      });
    }
  };

  // Add toast notification
  const addToast = (toast) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { ...toast, id, show: true }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  // Handle form creation
  const handleCreateForm = async () => {
    try {
      console.log('[FormCompletion] Creating new form:', formData);

      if (!supabaseClient) {
        const newForm = {
          id: Date.now(),
          ...formData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        setForms(prev => [newForm, ...prev]);
        addToast({
          title: "Form Created",
          message: `${formData.title} has been created successfully`,
          variant: "success",
        });
        setShowAddFormModal(false);
        setFormData({ title: '', description: '', template_type: 'completion', status: 'pending' });
        return;
      }

      const { data, error } = await supabaseClient
        .from('form_completions')
        .insert([formData])
        .select();

      if (error) {
        throw new Error(error.message);
      }

      setForms(prev => [data[0], ...prev]);
      addToast({
        title: "Form Created",
        message: `${formData.title} has been created successfully`,
        variant: "success",
      });

      setShowAddFormModal(false);
      setFormData({ title: '', description: '', template_type: 'completion', status: 'pending' });

    } catch (error) {
      console.error('[FormCompletion] Error creating form:', error);
      addToast({
        title: "Error",
        message: `Failed to create form. Please try again.`,
        variant: "danger",
      });
    }
  };

  // Handle form deletion
  const handleDeleteForm = async (form) => {
    if (!window.confirm(`Are you sure you want to delete "${form.title}"?`)) {
      return;
    }

    try {
      console.log('[FormCompletion] Deleting form:', form.id);

      if (!supabaseClient) {
        setForms(prev => prev.filter(f => f.id !== form.id));
        addToast({
          title: "Form Deleted",
          message: `${form.title} has been deleted`,
          variant: "info",
        });
        return;
      }

      const { error } = await supabaseClient
        .from('form_completions')
        .delete()
        .eq('id', form.id);

      if (error) {
        throw new Error(error.message);
      }

      setForms(prev => prev.filter(f => f.id !== form.id));
      addToast({
        title: "Form Deleted",
        message: `${form.title} has been deleted`,
        variant: "info",
      });

    } catch (error) {
      console.error('[FormCompletion] Error deleting form:', error);
      addToast({
        title: "Error",
        message: `Failed to delete form. Please try again.`,
        variant: "danger",
      });
    }
  };

  // Handle edit form
  const handleEditForm = (form) => {
    setSelectedForm(form);
    setFormData({
      title: form.title,
      description: form.description || '',
      template_type: form.template_type || 'completion',
      status: form.status || 'pending',
      priority: form.priority || 'normal'
    });
    setShowEditFormModal(true);
  };

  return (
    <div style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif', padding: '20px', backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
      {/* Accordion Component */}
      {isSettingsInitialized && (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', padding: '16px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <div>
          <h4 style={{ margin: 0, color: '#333', fontWeight: 600 }}>
            <span style={{ marginRight: '8px' }}>📋</span>Form Completion Tracker
          </h4>
          <p style={{ margin: '4px 0 0 0', color: '#666', fontSize: '14px' }}>
            Comprehensive form template management and completion tracking system
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            style={{ padding: '8px 16px', borderRadius: '4px', border: '1px solid #ffa500', backgroundColor: '#ffa500', color: 'white', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}
            onClick={() => setShowAddFormModal(true)}
          >
            <span>➕</span>Add Form
          </button>
          <button
            style={{ padding: '8px 16px', borderRadius: '4px', border: '1px solid #6c757d', backgroundColor: 'white', color: '#6c757d', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}
            onClick={fetchForms}
            disabled={isLoading}
          >
            <span>🔄</span>
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <div style={{ backgroundColor: '#f8d7da', color: '#721c24', padding: '12px', borderRadius: '4px', marginBottom: '24px', border: '1px solid #f5c6cb' }}>
          {error}
          <button
            style={{ float: 'right', background: 'none', border: 'none', color: '#721c24', cursor: 'pointer', fontSize: '18px' }}
            onClick={() => setError(null)}
          >
            ×
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '24px', marginBottom: '8px', color: '#007bff' }}>📊</div>
          <h6 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#666' }}>Total Forms</h6>
          <h4 style={{ margin: '0 0 4px 0', fontSize: '20px', fontWeight: 'bold', color: '#007bff' }}>{stats.totalForms}</h4>
          <small style={{ margin: 0, fontSize: '12px', color: '#999' }}>All forms</small>
        </div>
        <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '24px', marginBottom: '8px', color: '#28a745' }}>✅</div>
          <h6 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#666' }}>Completed</h6>
          <h4 style={{ margin: '0 0 4px 0', fontSize: '20px', fontWeight: 'bold', color: '#28a745' }}>{stats.completedForms}</h4>
          <small style={{ margin: 0, fontSize: '12px', color: '#999' }}>Finished forms</small>
        </div>
        <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '24px', marginBottom: '8px', color: '#ffc107' }}>⏳</div>
          <h6 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#666' }}>Pending</h6>
          <h4 style={{ margin: '0 0 4px 0', fontSize: '20px', fontWeight: 'bold', color: '#ffc107' }}>{stats.pendingForms}</h4>
          <small style={{ margin: 0, fontSize: '12px', color: '#999' }}>Awaiting completion</small>
        </div>
        <div style={{ backgroundColor: 'white', padding: '16px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '24px', marginBottom: '8px', color: '#ff6b35' }}>⚡</div>
          <h6 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#666' }}>Urgent</h6>
          <h4 style={{ margin: '0 0 4px 0', fontSize: '20px', fontWeight: 'bold', color: '#ff6b35' }}>{stats.urgentForms}</h4>
          <small style={{ margin: 0, fontSize: '12px', color: '#999' }}>High priority</small>
        </div>
      </div>

      {/* Search and Filters */}
      <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
        <div style={{ padding: '16px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ flex: '1', minWidth: '300px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500', color: '#333' }}>Search Forms</label>
              <div style={{ display: 'flex' }}>
                <span style={{ padding: '8px 12px', border: '1px solid #ddd', borderRight: 'none', borderRadius: '4px 0 0 4px', backgroundColor: '#f8f9fa' }}>🔍</span>
                <input
                  type="text"
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid #ddd', borderRadius: '0 4px 4px 0', fontSize: '14px', backgroundColor: 'white', color: '#000000' }}
                  placeholder="Search by title or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div style={{ minWidth: '150px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500', color: '#333' }}>Status</label>
              <select
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white', color: '#000000' }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div style={{ minWidth: '150px' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500', color: '#333' }}>Type</label>
              <select
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white', color: '#000000' }}
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="completion">Completion</option>
                <option value="assessment">Assessment</option>
                <option value="inspection">Inspection</option>
              </select>
            </div>
            <div style={{ minWidth: '120px', alignSelf: 'flex-end' }}>
              <button
                style={{ width: '100%', padding: '8px 16px', borderRadius: '4px', border: '1px solid #6c757d', backgroundColor: '#6c757d', color: 'white', cursor: 'pointer', fontSize: '14px' }}
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                  setTypeFilter("all");
                }}
              >
                Clear Filters
              </button>
            </div>
          </div>
          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <small style={{ color: '#666' }}>
              Showing {filteredAndSortedForms.length} of {forms.length} forms
            </small>
          </div>
        </div>
      </div>

      {/* Forms Table */}
      <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
        <div style={{ padding: '16px' }}>
          <h5 style={{ margin: 0, fontSize: '18px', color: '#333' }}>
            <span style={{ marginRight: '8px' }}>📋</span>Form Completion Tracker
          </h5>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
            <thead style={{ backgroundColor: 'white', borderBottom: '2px solid #dee2e6' }}>
              <tr>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#000000', borderBottom: '1px solid #dee2e6', backgroundColor: 'white' }}>Title</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#000000', borderBottom: '1px solid #dee2e6', backgroundColor: 'white' }}>Type</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#000000', borderBottom: '1px solid #dee2e6', backgroundColor: 'white' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#000000', borderBottom: '1px solid #dee2e6', backgroundColor: 'white' }}>Priority</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#000000', borderBottom: '1px solid #dee2e6', backgroundColor: 'white' }}>Created</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#000000', borderBottom: '1px solid #dee2e6', backgroundColor: 'white', width: '150px' }}>Actions</th>
              </tr>
            </thead>
            <tbody style={{ backgroundColor: 'white' }}>
              {filteredAndSortedForms.map((form) => (
                <tr
                  key={form.id}
                  style={{ borderBottom: '1px solid #dee2e6', backgroundColor: 'white', cursor: 'pointer' }}
                  onClick={() => {
                    setSelectedForm(form);
                    setShowFormDetailModal(true);
                  }}
                >
                  <td style={{ padding: '12px 16px', verticalAlign: 'top', color: '#000000' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ marginRight: '8px' }}>📄</span>
                      <div>
                        <strong>{form.title}</strong>
                        <br />
                        <small style={{ color: '#666' }}>
                          {form.description ? form.description.substring(0, 50) + (form.description.length > 50 ? '...' : '') : 'No description'}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', verticalAlign: 'top', color: '#000000' }}>
                    <span style={{ backgroundColor: '#d1ecf1', color: '#0c5460', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                      {form.template_type}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', verticalAlign: 'top', color: '#000000' }}>
                    <span style={{
                      backgroundColor: form.status === 'completed' ? '#d4edda' : form.status === 'in_progress' ? '#fff3cd' : form.status === 'pending' ? '#e2e3e5' : '#f8d7da',
                      color: form.status === 'completed' ? '#155724' : form.status === 'in_progress' ? '#856404' : form.status === 'pending' ? '#383d41' : '#721c24',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      {form.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', verticalAlign: 'top', color: '#000000' }}>
                    <span style={{
                      backgroundColor: form.priority === 'urgent' ? '#f8d7da' : form.priority === 'high' ? '#fff3cd' : '#d1ecf1',
                      color: form.priority === 'urgent' ? '#721c24' : form.priority === 'high' ? '#856404' : '#0c5460',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}>
                      {form.priority}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', verticalAlign: 'top', color: '#000000' }}>
                    {new Date(form.created_at).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '8px 16px', display: 'flex', gap: '4px', flexWrap: 'wrap' }} onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      {form.status === "pending" && (
                        <>
                          <button
                            style={{ backgroundColor: '#28a745', color: '#000000', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer' }}
                            onClick={() => handleFormAction(form, "in_progress")}
                            title="Mark as in progress"
                          >
                            ▶️
                          </button>
                        </>
                      )}
                      {form.status === "in_progress" && (
                        <>
                          <button
                            style={{ backgroundColor: '#28a745', color: '#000000', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer' }}
                            onClick={() => handleFormAction(form, "completed")}
                            title="Mark as completed"
                          >
                            ✅
                          </button>
                          <button
                            style={{ backgroundColor: '#ffc107', color: '#000000', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer' }}
                            onClick={() => handleFormAction(form, "pending")}
                            title="Mark as pending"
                          >
                            ⏸️
                          </button>
                        </>
                      )}
                      <button
                        style={{ backgroundColor: '#6c757d', color: '#000000', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer' }}
                        onClick={() => handleEditForm(form)}
                        title="Edit form"
                      >
                        ✏️
                      </button>
                      <button
                        style={{ backgroundColor: '#dc3545', color: '#000000', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer' }}
                        onClick={() => handleDeleteForm(form)}
                        title="Delete form"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Logout Button */}
      <button
        id="logout-button"
        onClick={() => {
          if (window.handleLogout) {
            window.handleLogout();
          } else {
            console.error("Global handleLogout function not found.");
          }
        }}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
          zIndex: 6000,
          transition: 'all 0.2s ease'
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = 'scale(1.1)';
          e.target.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.3)';
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = 'scale(1)';
          e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
        }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          width="24"
          height="24"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
    </div>
  );
};

export default FormCompletionPage;
