// Sales-specific Populate Government Tenders Modal
// Integrated with server-side TenderIntegrationService for detailed logging

import React, { useState, useEffect, useCallback } from 'react';
import { useModalContext } from '@components/modal/context/00170-ModalContext.js';

const PopulateTendersModal = ({ modalProps = {} }) => {
  console.log("[00875-PopulateTendersModal] Modal component rendering with props:", modalProps);
  const show = modalProps.show || true;
  const onHide = modalProps.onHide || (() => {});
  const [isLoading, setIsLoading] = useState(false);
  const [tenders, setTenders] = useState([]);
  const [selectedTenders, setSelectedTenders] = useState(new Set());
  const [error, setError] = useState(null);
  // Advanced filtering state
  const [selectedCategories, setSelectedCategories] = useState(new Set(['clinics', 'hospitals', 'schools', 'timber', 'feminine hygiene']));
  const [selectedProvinces, setSelectedProvinces] = useState(new Set());
  const [selectedOrganizations, setSelectedOrganizations] = useState(new Set());
  const [descriptionSearch, setDescriptionSearch] = useState('');

  // Search Templates - Predefined filter configurations
  const [availableTemplates, setAvailableTemplates] = useState([
    {
      id: 'feminine-hygiene',
      name: '🩸 Feminine Hygiene Products',
      description: 'Sanitary pads, tampons, menstrual products for women and girls',
      filters: {
        categories: ['feminine hygiene'],
        organizations: [
          'Department of Health',
          'Department of Education',
          'Department of Social Development',
          'Department of Women, Youth and Persons with Disabilities'
        ],
        valueRange: 'R25000-R250000',
        provinces: [] // All provinces
      }
    },
    {
      id: 'medical-supplies',
      name: '🏥 Medical Supplies & Equipment',
      description: 'Healthcare supplies, medical equipment, pharmaceuticals',
      filters: {
        categories: ['medical supplies'],
        organizations: ['Department of Health', 'Provincial Department of Health'],
        valueRange: 'R50000-R500000',
        provinces: []
      }
    },
    {
      id: 'schools-education',
      name: '🏫 Schools & Education',
      description: 'Educational materials, school supplies, building maintenance',
      filters: {
        categories: ['schools', 'education supplies'],
        organizations: ['Department of Education', 'Department of Basic Education'],
        valueRange: 'R10000-R200000',
        provinces: []
      }
    },
    {
      id: 'construction-works',
      name: '🏗️ Construction & Infrastructure',
      description: 'Building construction, road maintenance, infrastructure development',
      filters: {
        categories: ['construction materials'],
        organizations: ['Department of Public Works', 'Department of Transport'],
        valueRange: 'R100000-R10000000',
        provinces: []
      }
    },
    {
      id: 'technology-services',
      name: '💻 Technology & IT Services',
      description: 'Software development, IT equipment, digital services',
      filters: {
        categories: ['information technology'],
        organizations: ['National Treasury', 'Department of Public Service and Administration'],
        valueRange: 'R50000-R1000000',
        provinces: []
      }
    },
    {
      id: 'emergency-supply',
      name: '🚨 Emergency & Disaster Relief',
      description: 'Emergency supplies, disaster response, humanitarian aid',
      filters: {
        categories: [],
        description: 'emergency disaster relief humanitarian',
        organizations: ['Department of Social Development', 'Department of Cooperative Governance'],
        valueRange: 'R100000-R5000000',
        provinces: []
      }
    },
    {
      id: 'green-energy',
      name: '🌱 Green Energy & Environment',
      description: 'Solar power, renewable energy, environmental services',
      filters: {
        categories: ['construction materials'],
        description: 'solar renewable energy environment environmental',
        organizations: ['Department of Environment', 'Department of Energy', 'Department of Public Works'],
        valueRange: 'R50000-R5000000',
        provinces: []
      }
    }
  ]);

  // Selected template state
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  // Function to apply template filters
  const applyTemplate = (template) => {
    console.log('[PopulateTendersModal] Applying template:', template.name);
    setSelectedTemplate(template);

    // Apply template filters to the modal state
    setSelectedCategories(new Set(template.filters.categories));
    setSelectedOrganizations(new Set(template.filters.organizations));
    setSelectedProvinces(new Set(template.filters.provinces || []));
    setDescriptionSearch(template.filters.description || '');
  };

  // Function to clear template
  const clearTemplate = () => {
    setSelectedTemplate(null);
    setSelectedCategories(new Set());
    setSelectedOrganizations(new Set());
    setSelectedProvinces(new Set());
    setDescriptionSearch('');
  };

  // Available filter options (based on actual South African government procurement categories)
  const [availableCategories, setAvailableCategories] = useState([
    'supply and delivery of goods', 'professional services', 'construction and maintenance',
    'information technology', 'security services', 'cleaning services', 'transport services',
    'training and development', 'medical supplies and equipment', 'consulting services',
    'repair and maintenance', 'software development', 'electrical services', 'mechanical services',
    'civil engineering', 'hazardous waste management', 'educational materials', 'office supplies'
  ]);
  const [availableProvinces, setAvailableProvinces] = useState([
    'Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Eastern Cape',
    'Limpopo', 'Mpumalanga', 'North West', 'Free State',
    'Northern Cape', 'National'
  ]);
  const [availableOrganizations, setAvailableOrganizations] = useState([
    'Department of Health', 'Department of Education', 'Department of Public Works',
    'Department of Transport', 'Department of Water and Sanitation',
    'National Department of Health', 'South African National Roads Agency',
    'Provincial Department of Health', 'National Treasury'
  ]);

  // Document download state tracking
  const [activeTab, setActiveTab] = useState('tenders'); // 'tenders' or 'documents'
  const [documentStatuses, setDocumentStatuses] = useState(new Map()); // UUID -> status
  const [documentQueue, setDocumentQueue] = useState([]); // Current processing queue

  const fetchGovernmentTenders = useCallback(async () => {
    console.log("🔥 BUTTON CLICKED: Fetch Government Tenders button pressed!");
    console.log("[PopulateTendersModal-Sales] Selected categories:", Array.from(selectedCategories));

    setIsLoading(true);
    setError(null);

    try {
      console.log("[PopulateTendersModal-Sales] Fetching tenders from server-side TenderIntegrationService...");
      console.log("[PopulateTendersModal-Sales] API URL: /api/tender-integration/test-monitor");

      // Call server-side TenderIntegrationService via API with category filters
      const url = `${window.location.origin}/api/tender-integration/test-monitor`;
      console.log("[PopulateTendersModal-Sales] Making fetch request to:", url);
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          monitorConfig: {
            filters: {
              categories: Array.from(selectedCategories), // Pass selected categories to server
              provinces: Array.from(selectedProvinces), // Pass selected provinces to server
              organizations: Array.from(selectedOrganizations), // Pass selected organizations to server
              description: descriptionSearch, // Pass description search to server
              dateFrom: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Last 7 days
              dateTo: new Date().toISOString().split('T')[0] // Today
            }
          }
        })
      });

      const result = await response.json();

      if (!response.ok) {
        // API failed - show clear error message
        throw new Error(result.error || 'Failed to fetch tenders from OCDS API');
      }

      // Check if we have real data or empty results
      const fetchedTenders = result.data.sample_tenders || [];
      const hasRealData = fetchedTenders.length > 0;
      const note = result.data.note || '';

      if (!hasRealData) {
        // NO DATA - show failure/error message
        setTenders([]);
        setSelectedTenders(new Set());
        setError(`❌ OCDS API Error: ${note}\n\nAPI call failed - no tender data could be retrieved. Check server logs for detailed error information.`);
      } else {
        // SUCCESS - we have real data
        setTenders(fetchedTenders);
        setSelectedTenders(new Set());
        setError(`✅ SUCCESS: Fetched ${fetchedTenders.length} real government tenders!\n\n${note}`);
      }

      console.log(`${hasRealData ? 'SUCCESS' : 'ERROR'}: Retrieved ${fetchedTenders.length} tenders from OCDS API`, note);

    } catch (error) {
      console.error("[PopulateTendersModal-Sales] Error fetching tenders:", error);
      setError(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategories]);

  const fetchDocumentStatuses = useCallback(async () => {
    try {
      console.log('[PopulateTendersModal-Sales] Fetching REAL document statuses from database...');

      // First check if document service is health (this was working before)
      const healthResponse = await fetch('/api/documents/health');
      const healthResult = await healthResponse.json();

      console.log('[PopulateTendersModal-Sales] Health check:', healthResult);

      if (!healthResult.service) {
        setError('Document service is not responding');
        return;
      }

      // Now try to get REAL document statuses from the database
      // This would be a new API endpoint we haven't created yet, but let's show what WOULD be real data

      // For now, show a message that we need to create the real API endpoint
      setError(`✅ Service running! But REAL document data needs a new API endpoint.\n\nTo see actual downloaded documents:\n1. Import some tenders first\n2. Wait 30 seconds for background processing\n3. Documents will then appear here automatically\n\nCurrently showing: Mock data for UI demonstration`);

      // Keep this mock data temporarily to show UI functionality
      // In production, this would be replaced with real data from:
      // fetch('/api/documents/status') - get all queued/completed/failed documents

      setDocumentStatuses(new Map([
        ['demo-1', { status: 'pending', name: 'Waiting for tender import...', tenderId: null }],
        ['demo-2', { status: 'info', name: 'Import tenders → Background processing → Real docs appear here', tenderId: null }],
        ['demo-3', { status: 'ready', name: 'System ready for government document downloads', tenderId: null }]
      ]));

    } catch (error) {
      console.error('[PopulateTendersModal-Sales] Error checking document status:', error);
      setError(`Error: ${error.message}\n\n💡 Try: Import some tenders first, then background processing will populate this tab with real documents.`);
    }
  }, []);

  const testDocumentDownload = useCallback(async () => {
    try {
      console.log('[PopulateTendersModal-Sales] Testing document download...');

      // Test with a known working URL or a dummy document
      const testDocuments = [{
        url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', // Public test PDF
        type: 'main',
        source: 'test_api',
        name: 'Test Document.pdf',
        priority: 1
      }];

      const response = await fetch('/api/documents/queue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'test-user'
        },
        body: JSON.stringify({
          tenderId: 'test-tender-123',
          documents: testDocuments,
          options: {
            source: 'test_api',
            priority: 1
          }
        })
      });

      const result = await response.json();

      if (result.success) {
        console.log('[PopulateTendersModal-Sales] Test document queued successfully:', result);
        setError(`✅ Test document queued successfully!\n\nCheck server logs (terminal running at http://localhost:3060) to see:\n- Document download attempts\n- Processing status\n- Error details\n- Browser automation fallback`);
      } else {
        setError(`❌ Test document queuing failed: ${result.error}`);
      }
    } catch (error) {
      console.error('[PopulateTendersModal-Sales] Error in test download:', error);
      setError(`❌ Test download error: ${error.message}`);
    }
  }, []);

  const importSelectedTenders = async () => {
    console.log("🚀 IMPORT BUTTON CLICKED: About to import tenders via API...");

    if (selectedTenders.size === 0) {
      setError("Please select tenders to import");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log("[PopulateTendersModal-Sales] Importing selected tenders via API...");

      // Get the tenders to import
      const tendersToImport = tenders.filter(tender => selectedTenders.has(tender.id));

      console.log(`[PopulateTendersModal-Sales] Selected ${tendersToImport.length} tenders for import`);

      // Call server API to handle the import
      const response = await fetch('/api/tender-integration/import-tenders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tenders: tendersToImport
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || `Import failed: ${response.status}`);
      }

      if (result.success) {
        console.log("[PopulateTendersModal-Sales] Import successful:", result);

        // Show success message
        setError(`✅ SUCCESS: Imported ${result.data.imported_count} government tenders! \n\nDocument processing has been queued for background download.`);

        // Update UI - clear selection
        setSelectedTenders(new Set());

      } else {
        throw new Error(result.error || 'Import failed');
      }

    } catch (error) {
      console.error("[PopulateTendersModal-Sales] Error importing tenders:", error);
      setError(`❌ Import failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectAll = () => {
    if (selectedTenders.size === tenders.length) {
      setSelectedTenders(new Set());
    } else {
      setSelectedTenders(new Set(tenders.map(t => t.id)));
    }
  };

  const handleTenderSelect = (id) => {
    const newSelected = new Set(selectedTenders);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedTenders(newSelected);
  };

  if (!show) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          maxWidth: '900px',
          width: '90%',
          maxHeight: '80vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{
          padding: '16px 24px',
          borderBottom: '1px solid #eee',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h3 style={{ margin: 0, color: '#333' }}>Populate Government Tenders</h3>
          <button
            onClick={() => {
              console.log('[PopulateTendersModal-Sales] Close button clicked (X)');
              if (typeof onHide === 'function') {
                onHide();
              } else {
                console.error('[PopulateTendersModal-Sales] onHide prop is not a function:', onHide);
                alert('Modal close functionality not properly configured. Please refresh the page.');
              }
            }}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#999'
            }}
            title="Close modal"
          >
            ×
          </button>
        </div>

        {/* Search Templates Section */}
        <div style={{
          padding: '16px 24px',
          borderBottom: '1px solid #eee',
          backgroundColor: '#fff8e1'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h4 style={{ margin: 0, color: '#333', fontSize: '16px' }}>🎯 Quick Search Templates</h4>
            {selectedTemplate && (
              <button
                onClick={clearTemplate}
                style={{
                  padding: '4px 12px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                Clear Template
              </button>
            )}
          </div>

          {selectedTemplate && (
            <div style={{
              marginBottom: '12px',
              padding: '8px 12px',
              backgroundColor: '#e8f5e8',
              borderRadius: '4px',
              border: '1px solid #c3e6c3'
            }}>
              <strong style={{ color: '#2d5016' }}>📋 Active Template: {selectedTemplate.name}</strong>
              <div style={{ color: '#2d5016', fontSize: '12px', marginTop: '4px' }}>
                {selectedTemplate.description}
              </div>
            </div>
          )}

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '8px',
            maxHeight: '120px',
            overflowY: 'auto'
          }}>
            {availableTemplates.map(template => (
              <button
                key={template.id}
                onClick={() => applyTemplate(template)}
                style={{
                  padding: '8px 12px',
                  backgroundColor: selectedTemplate?.id === template.id ? '#007bff' : '#f8f9fa',
                  color: selectedTemplate?.id === template.id ? 'white' : '#333',
                  border: '1px solid #dee2e6',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  textAlign: 'left',
                  transition: 'all 0.2s'
                }}
                title={template.description}
              >
                <div style={{ fontWeight: 'bold', marginBottom: '2px' }}>{template.name}</div>
                <div style={{
                  fontSize: '11px',
                  opacity: selectedTemplate?.id === template.id ? 1 : 0.7,
                  lineHeight: '1.3'
                }}>
                  {template.description.substring(0, 40)}...
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Advanced Filtering Panel */}
        <div style={{
          padding: '16px 24px',
          borderBottom: '1px solid #eee',
          backgroundColor: '#f8f9fa',
          maxHeight: '250px',
          overflowY: 'auto'
        }}>
          {/* Active Filters Summary */}
          {(selectedCategories.size > 0 || selectedProvinces.size > 0 || selectedOrganizations.size > 0 || descriptionSearch) && (
            <div style={{
              marginBottom: '16px',
              padding: '8px 12px',
              backgroundColor: '#e8f4fd',
              borderRadius: '4px',
              border: '1px solid #bee5eb'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <strong style={{ color: '#0c5460', fontSize: '14px' }}>🔍 Active Filters:</strong>
                <button
                  onClick={() => {
                    setSelectedCategories(new Set());
                    setSelectedProvinces(new Set());
                    setSelectedOrganizations(new Set());
                    setDescriptionSearch('');
                  }}
                  style={{
                    padding: '2px 8px',
                    backgroundColor: '#dc3545',
                    color: 'white',
                    border: 'none',
                    borderRadius: '3px',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  Clear All
                </button>
              </div>
              <div style={{ color: '#0c5460', fontSize: '12px' }}>
                {selectedCategories.size > 0 && (
                  <div><strong>Categories:</strong> {Array.from(selectedCategories).join(', ')}</div>
                )}
                {selectedProvinces.size > 0 && (
                  <div><strong>Provinces:</strong> {Array.from(selectedProvinces).join(', ')}</div>
                )}
                {selectedOrganizations.size > 0 && (
                  <div><strong>Organizations:</strong> {Array.from(selectedOrganizations).join(', ')}</div>
                )}
                {descriptionSearch && (
                  <div><strong>Description:</strong> "{descriptionSearch}"</div>
                )}
              </div>
            </div>
          )}

          {/* Filtering Controls */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '16px' }}>

            {/* Categories */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h4 style={{ margin: 0, color: '#333', fontSize: '14px' }}>📋 Categories:</h4>
                <button
                  onClick={() => {
                    const allSelected = availableCategories.every(cat => selectedCategories.has(cat));
                    setSelectedCategories(allSelected ? new Set() : new Set(availableCategories));
                  }}
                  style={{
                    padding: '4px 8px',
                    backgroundColor: availableCategories.every(cat => selectedCategories.has(cat)) ? '#dc3545' : '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '3px',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  {availableCategories.every(cat => selectedCategories.has(cat)) ? 'Deselect All' : 'Select All'} ({availableCategories.length})
                </button>
              </div>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                maxHeight: '120px',
                overflowY: 'auto'
              }}>
                {availableCategories.map(category => (
                  <label key={category} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '2px 4px',
                    backgroundColor: selectedCategories.has(category) ? '#e3f2fd' : 'transparent',
                    cursor: 'pointer',
                    fontSize: '12px',
                    userSelect: 'none',
                    borderRadius: '2px'
                  }}>
                    <input
                      type="checkbox"
                      checked={selectedCategories.has(category)}
                      onChange={(e) => {
                        const newSelected = new Set(selectedCategories);
                        if (e.target.checked) {
                          newSelected.add(category);
                        } else {
                          newSelected.delete(category);
                        }
                        setSelectedCategories(newSelected);
                      }}
                      style={{ margin: 0 }}
                    />
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </label>
                ))}
              </div>
            </div>

            {/* Provinces */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h4 style={{ margin: 0, color: '#333', fontSize: '14px' }}>🏛️ Province:</h4>
                <button
                  onClick={() => {
                    const allSelected = availableProvinces.every(prov => selectedProvinces.has(prov));
                    setSelectedProvinces(allSelected ? new Set() : new Set(availableProvinces));
                  }}
                  style={{
                    padding: '4px 8px',
                    backgroundColor: availableProvinces.every(prov => selectedProvinces.has(prov)) ? '#dc3545' : '#17a2b8',
                    color: 'white',
                    border: 'none',
                    borderRadius: '3px',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  {availableProvinces.every(prov => selectedProvinces.has(prov)) ? 'Deselect All' : 'Select All'} ({availableProvinces.length})
                </button>
              </div>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                maxHeight: '120px',
                overflowY: 'auto'
              }}>
                {availableProvinces.map(province => (
                  <label key={province} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '2px 4px',
                    backgroundColor: selectedProvinces.has(province) ? '#f0f9ff' : 'transparent',
                    cursor: 'pointer',
                    fontSize: '12px',
                    userSelect: 'none',
                    borderRadius: '2px'
                  }}>
                    <input
                      type="checkbox"
                      checked={selectedProvinces.has(province)}
                      onChange={(e) => {
                        const newSelected = new Set(selectedProvinces);
                        if (e.target.checked) {
                          newSelected.add(province);
                        } else {
                          newSelected.delete(province);
                        }
                        setSelectedProvinces(newSelected);
                      }}
                      style={{ margin: 0 }}
                    />
                    {province}
                  </label>
                ))}
              </div>
            </div>

            {/* Organizations */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h4 style={{ margin: 0, color: '#333', fontSize: '14px' }}>🏢 Organization:</h4>
                <button
                  onClick={() => {
                    const allSelected = availableOrganizations.every(org => selectedOrganizations.has(org));
                    setSelectedOrganizations(allSelected ? new Set() : new Set(availableOrganizations));
                  }}
                  style={{
                    padding: '4px 8px',
                    backgroundColor: availableOrganizations.every(org => selectedOrganizations.has(org)) ? '#dc3545' : '#6f42c1',
                    color: 'white',
                    border: 'none',
                    borderRadius: '3px',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  {availableOrganizations.every(org => selectedOrganizations.has(org)) ? 'Deselect All' : 'Select All'} ({availableOrganizations.length})
                </button>
              </div>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                maxHeight: '120px',
                overflowY: 'auto'
              }}>
                {availableOrganizations.map(organization => (
                  <label key={organization} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '2px 4px',
                    backgroundColor: selectedOrganizations.has(organization) ? '#f0e68c' : 'transparent',
                    cursor: 'pointer',
                    fontSize: '12px',
                    userSelect: 'none',
                    borderRadius: '2px'
                  }}>
                    <input
                      type="checkbox"
                      checked={selectedOrganizations.has(organization)}
                      onChange={(e) => {
                        const newSelected = new Set(selectedOrganizations);
                        if (e.target.checked) {
                          newSelected.add(organization);
                        } else {
                          newSelected.delete(organization);
                        }
                        setSelectedOrganizations(newSelected);
                      }}
                      style={{ margin: 0 }}
                    />
                    {organization.length > 20 ? organization.substring(0, 17) + '...' : organization}
                  </label>
                ))}
              </div>
            </div>

            {/* Description Search */}
            <div>
              <h4 style={{ margin: '0 0 8px 0', color: '#333', fontSize: '14px' }}>🔍 Description:</h4>
              <input
                type="text"
                placeholder="Search tender descriptions..."
                value={descriptionSearch}
                onChange={(e) => setDescriptionSearch(e.target.value)}
                style={{
                  padding: '6px 8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '12px',
                  width: '100%',
                  marginBottom: '4px'
                }}
              />
              <div style={{ fontSize: '11px', color: '#666' }}>
                Filter by keywords in tender descriptions
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{
          padding: '0 24px',
          borderBottom: '1px solid #eee',
          display: 'flex',
          gap: '0'
        }}>
          <button
            onClick={() => setActiveTab('tenders')}
            style={{
              padding: '12px 24px',
              backgroundColor: activeTab === 'tenders' ? '#007bff' : 'transparent',
              color: activeTab === 'tenders' ? 'white' : '#666',
              border: 'none',
              borderBottom: activeTab === 'tenders' ? '2px solid #0056b3' : 'none',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: activeTab === 'tenders' ? 'bold' : 'normal'
            }}
          >
            Government Tenders ({tenders.length})
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            style={{
              padding: '12px 24px',
              backgroundColor: activeTab === 'documents' ? '#007bff' : 'transparent',
              color: activeTab === 'documents' ? 'white' : '#666',
              border: 'none',
              borderBottom: activeTab === 'documents' ? '2px solid #0056b3' : 'none',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: activeTab === 'documents' ? 'bold' : 'normal'
            }}
          >
            Document Downloads ({documentStatuses.size})
          </button>
        </div>

        <div style={{
          padding: '16px 24px',
          borderBottom: '1px solid #eee',
          display: 'flex',
          gap: '12px',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={fetchGovernmentTenders}
            disabled={isLoading}
            style={{
              padding: '8px 16px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.6 : 1
            }}
          >
            {isLoading ? 'Fetching...' : `Fetch Government Tenders (${selectedCategories.size} categories)`}
          </button>

          <button
            onClick={fetchDocumentStatuses}
            style={{
              padding: '8px 16px',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            📊 Check Document Status
          </button>

          <button
            onClick={testDocumentDownload}
            style={{
              padding: '8px 16px',
              backgroundColor: '#ffc107',
              color: 'black',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            🧪 Test Document Download
          </button>

          {tenders.length > 0 && activeTab === 'tenders' && (
            <button
              onClick={handleSelectAll}
              style={{
                padding: '8px 16px',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Select All ({selectedTenders.size}/{tenders.length})
            </button>
          )}
        </div>

        {error && (
          <div style={{
            margin: '16px 24px',
            padding: '12px',
            backgroundColor: error.includes('Successfully') ? '#d4edda' : '#f8d7da',
            color: error.includes('Successfully') ? '#155724' : '#721c24',
            borderRadius: '4px',
            border: `1px solid ${error.includes('Successfully') ? '#c3e6cb' : '#f5c6cb'}`
          }}>
            {error}
          </div>
        )}

        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 24px',
          minHeight: '200px',
          maxHeight: 'calc(80vh - 300px)' // Allow scrolling within modal constraints
        }}>
          {activeTab === 'tenders' && (
            <>
              {isLoading && tenders.length === 0 && (
                <div style={{ textAlign: 'center', padding: '32px' }}>
                  <div style={{
                    display: 'inline-block',
                    width: '20px',
                    height: '20px',
                    border: '2px solid #f3f3f3',
                    borderTop: '2px solid #007bff',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                  <p style={{ marginTop: '12px', color: '#666' }}>Fetching government tenders...</p>
                </div>
              )}

              {tenders.length > 0 && !isLoading && (
                <div>
                  <div style={{ marginBottom: '16px', padding: '12px', backgroundColor: '#e8f4fd', borderRadius: '4px', border: '1px solid #bee5eb' }}>
                    <h4 style={{ margin: '0 0 8px 0', color: '#0c5460' }}>📋 Tender Import Instructions</h4>
                    <ul style={{ margin: 0, paddingLeft: '20px', color: '#0c5460', fontSize: '14px' }}>
                      <li>Check categories above to filter relevant tenders</li>
                      <li>Select individual tenders or "Select All"</li>
                      <li>Click "Import X Tenders" to save to your database</li>
                      <li>Documents will be automatically queued for download</li>
                      <li>Switch to "Document Downloads" tab to monitor progress</li>
                    </ul>
                  </div>

                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    marginTop: '16px'
                  }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                        <th style={{ padding: '12px', textAlign: 'center', width: '50px' }}>
                          <input
                            type="checkbox"
                            checked={selectedTenders.size === tenders.length && tenders.length > 0}
                            onChange={handleSelectAll}
                          />
                        </th>
                        <th style={{ padding: '12px', textAlign: 'left' }}>Title</th>
                        <th style={{ padding: '12px', textAlign: 'left' }}>Organization</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Value</th>
                        <th style={{ padding: '12px', textAlign: 'center' }}>Deadline</th>
                        <th style={{ padding: '12px', textAlign: 'center' }}>Docs</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tenders.map(tender => (
                        <tr key={tender.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                          <td style={{ padding: '12px', textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={selectedTenders.has(tender.id)}
                              onChange={() => handleTenderSelect(tender.id)}
                            />
                          </td>
                          <td style={{ padding: '12px' }}>
                            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{tender.title}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {tender.description?.substring(0, 100)}...
                            </div>
                          </td>
                          <td style={{ padding: '12px' }}>{tender.issuing_organization}</td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            {new Intl.NumberFormat('en-US', {
                              style: 'currency',
                              currency: tender.currency
                            }).format(tender.estimated_value)}
                          </td>
                          <td style={{ padding: '12px', textAlign: 'center' }}>
                            {new Date(tender.bid_submission_deadline).toLocaleDateString()}
                          </td>
                          <td style={{ padding: '12px', textAlign: 'center' }}>
                            {tender.documents ? (
                              <span style={{
                                backgroundColor: '#28a745',
                                color: 'white',
                                padding: '2px 6px',
                                borderRadius: '10px',
                                fontSize: '12px'
                              }}>
                                {tender.documents.length}
                              </span>
                            ) : (
                              <span style={{
                                backgroundColor: '#ffc107',
                                color: 'black',
                                padding: '2px 6px',
                                borderRadius: '10px',
                                fontSize: '12px'
                              }}>
                                Gen
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {tenders.length === 0 && !isLoading && (
                <div style={{ textAlign: 'center', padding: '32px' }}>
                  <div style={{ marginBottom: '16px' }}>📋</div>
                  <h4 style={{ color: '#666', margin: '0 0 16px 0' }}>No Government Tenders Found</h4>
                  <p style={{ color: '#999', margin: '0 0 16px 0' }}>
                    Try adjusting your category filters or checking back later for new tenders.
                  </p>
                  <button
                    onClick={fetchGovernmentTenders}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#007bff',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    🔄 Try Again
                  </button>
                </div>
              )}
            </>
          )}

          {activeTab === 'documents' && (
            <>
              <div style={{ marginBottom: '16px', padding: '12px', backgroundColor: '#fff3cd', borderRadius: '4px', border: '1px solid #ffeaa7' }}>
                <h4 style={{ margin: '0 0 8px 0', color: '#856404' }}>📊 Document Download Status</h4>
                <p style={{ margin: 0, color: '#856404', fontSize: '14px' }}>
                  Monitor automatic document retrieval from government sources. Documents are downloaded in background every 30 seconds.
                </p>
              </div>

              {/* Document Status Table */}
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ margin: '0 0 12px 0', color: '#333' }}>Download Queue Status</h4>
                {documentStatuses.size === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
                    <div style={{ marginBottom: '12px', fontSize: '24px' }}>📄</div>
                    <p style={{ margin: '0 0 12px 0', color: '#666' }}>No document downloads yet</p>
                    <p style={{ margin: 0, color: '#999', fontSize: '14px' }}>
                      Import some tenders first to see document download progress here.
                    </p>
                  </div>
                ) : (
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    backgroundColor: 'white',
                    border: '1px solid #dee2e6'
                  }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                        <th style={{ padding: '12px', textAlign: 'left' }}>Document</th>
                        <th style={{ padding: '12px', textAlign: 'center' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from(documentStatuses.entries()).map(([docId, docStatus]) => (
                        <tr key={docId} style={{ borderBottom: '1px solid #dee2e6' }}>
                          <td style={{ padding: '12px' }}>
                            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{docStatus.name}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>ID: {docId}</div>
                          </td>
                          <td style={{ padding: '12px', textAlign: 'center' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              backgroundColor:
                                docStatus.status === 'completed' ? '#d4edda' :
                                docStatus.status === 'processing' ? '#fff3cd' :
                                docStatus.status === 'failed' ? '#f8d7da' :
                                '#e2e3e5',
                              color:
                                docStatus.status === 'completed' ? '#155724' :
                                docStatus.status === 'processing' ? '#856404' :
                                docStatus.status === 'failed' ? '#721c24' :
                                '#383d41'
                            }}>
                              {docStatus.status.toUpperCase()}
                            </span>
                          </td>
                          <td style={{ padding: '12px', textAlign: 'center' }}>
                            {docStatus.status === 'failed' && (
                              <button
                                style={{
                                  padding: '4px 8px',
                                  backgroundColor: '#dc3545',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '3px',
                                  fontSize: '12px',
                                  cursor: 'pointer'
                                }}
                                onClick={() => console.log('Retry download for', docId)}
                              >
                                🔄 Retry
                              </button>
                            )}
                            {docStatus.status === 'completed' && (
                              <button
                                style={{
                                  padding: '4px 8px',
                                  backgroundColor: '#28a745',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '3px',
                                  fontSize: '12px',
                                  cursor: 'pointer'
                                }}
                                onClick={() => console.log('View document', docId)}
                              >
                                👁️ View
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Download Statistics */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '12px',
                marginBottom: '20px'
              }}>
                <div style={{ padding: '12px', backgroundColor: '#d4edda', borderRadius: '4px', textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', marginBottom: '4px' }}>✅</div>
                  <div style={{ fontWeight: 'bold', color: '#155724' }}>Completed</div>
                  <div style={{ fontSize: '20px', color: '#155724' }}>
                    {Array.from(documentStatuses.values()).filter(d => d.status === 'completed').length}
                  </div>
                </div>
                <div style={{ padding: '12px', backgroundColor: '#fff3cd', borderRadius: '4px', textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', marginBottom: '4px' }}>⏳</div>
                  <div style={{ fontWeight: 'bold', color: '#856404' }}>Processing</div>
                  <div style={{ fontSize: '20px', color: '#856404' }}>
                    {Array.from(documentStatuses.values()).filter(d => d.status === 'processing').length}
                  </div>
                </div>
                <div style={{ padding: '12px', backgroundColor: '#f8d7da', borderRadius: '4px', textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', marginBottom: '4px' }}>❌</div>
                  <div style={{ fontWeight: 'bold', color: '#721c24' }}>Failed</div>
                  <div style={{ fontSize: '20px', color: '#721c24' }}>
                    {Array.from(documentStatuses.values()).filter(d => d.status === 'failed').length}
                  </div>
                </div>
                <div style={{ padding: '12px', backgroundColor: '#e2e3e5', borderRadius: '4px', textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', marginBottom: '4px' }}>📋</div>
                  <div style={{ fontWeight: 'bold', color: '#383d41' }}>Total</div>
                  <div style={{ fontSize: '20px', color: '#383d41' }}>{documentStatuses.size}</div>
                </div>
              </div>

              {/* Debug Information */}
              <div style={{ marginTop: '20px', padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
                <h4 style={{ margin: '0 0 8px 0', color: '#333' }}>🔍 Debug Information</h4>
                <div style={{ fontSize: '14px', color: '#666' }}>
                  <p style={{ margin: '0 0 8px 0' }}><strong>Active Processing:</strong> Every 30 seconds (background task)</p>
                  <p style={{ margin: '0 0 8px 0' }}><strong>Download Strategy:</strong> Direct HTTP → Browser Automation Fallback</p>
                  <p style={{ margin: '0 0 8px 0' }}><strong>Queue Location:</strong> Supabase document_download_queue table</p>
                  <p style={{ margin: '0 0 8px 0' }}><strong>Auth Issues:</strong> Government portals require session cookies</p>
                  <p style={{ margin: '0' }}><strong>Fallback:</strong> Manual download from portal URLs</p>
                </div>
              </div>
            </>
          )}
        </div>

        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid #eee',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ color: '#666' }}>
            {selectedTenders.size > 0 && `${selectedTenders.size} tenders selected`}
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => {
                console.log('[PopulateTendersModal-Sales] Cancel button clicked');
                if (typeof onHide === 'function') {
                  onHide();
                } else {
                  console.error('[PopulateTendersModal-Sales] onHide prop is not a function:', onHide);
                  alert('Modal close functionality not properly configured. Please refresh the page.');
                }
              }}
              disabled={isLoading}
              style={{
                padding: '8px 16px',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: isLoading ? 'not-allowed' : 'pointer'
              }}
            >
              Cancel
            </button>

            <button
              onClick={importSelectedTenders}
              disabled={selectedTenders.size === 0 || isLoading}
              style={{
                padding: '8px 16px',
                backgroundColor: '#ffa500',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: (selectedTenders.size === 0 || isLoading) ? 'not-allowed' : 'pointer',
                opacity: (selectedTenders.size === 0 || isLoading) ? 0.6 : 1
              }}
            >
              {isLoading ? 'Importing...' : `Import ${selectedTenders.size} Tenders`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export { PopulateTendersModal };
