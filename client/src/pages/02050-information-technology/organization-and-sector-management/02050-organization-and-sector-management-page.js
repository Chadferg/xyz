import React, { useState, useEffect } from 'react';
import sectorConfig from '@common/js/config/00200-sector-config.js';
import organizationConfig from '@common/js/config/00200-organization-config.js';
import DocumentNumberingConfig from '../components/DocumentNumberingConfig.js';

const OrganizationAndSectorManagementPage = () => {
  const [sectors, setSectors] = useState([]);
  const [selectedSector, setSelectedSector] = useState('');
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrganization, setSelectedOrganization] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initPage = async () => {
      try {
        setIsLoading(true);
        
        // Initialize sector configuration
        await sectorConfig.initialize();
        const allSectors = sectorConfig.getAllSectors();
        setSectors(allSectors);

        const activeSector = sectorConfig.getActiveSector();
        if (activeSector) {
          setSelectedSector(activeSector.sector_name);
        } else if (allSectors.length > 0) {
          setSelectedSector(allSectors[0].sector_name);
        }

        // Initialize organization configuration
        await organizationConfig.initialize();
        const allOrganizations = organizationConfig.getAllOrganizations();
        setOrganizations(allOrganizations);

        const activeOrganization = organizationConfig.getActiveOrganization();
        if (activeOrganization) {
          setSelectedOrganization(activeOrganization.organization_name);
        } else if (allOrganizations.length > 0) {
          setSelectedOrganization(allOrganizations[0].organization_name);
        }
      } catch (error) {
        console.error('Error initializing organization and sector management:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    initPage();
  }, []);

  useEffect(() => {
    // Filter organizations based on the currently selected sector
    if (selectedSector && sectors.length > 0) {
      const activeSectorObj = sectors.find(s => s.sector_name === selectedSector);
      if (activeSectorObj) {
        const filteredOrgs = organizationConfig.getOrganizationsBySector(activeSectorObj.sector_id);
        setOrganizations(filteredOrgs);
        
        // If the currently selected organization is not in the filtered list, select the first available
        if (!filteredOrgs.some(org => org.organization_name === selectedOrganization) && filteredOrgs.length > 0) {
          const newOrgName = filteredOrgs[0].organization_name;
          organizationConfig.setActiveOrganization(newOrgName);
          setSelectedOrganization(newOrgName);
        } else if (filteredOrgs.length === 0) {
          organizationConfig.setActiveOrganization(null);
          setSelectedOrganization('');
        }
      }
    }
  }, [selectedSector, sectors]); // Re-run when selectedSector or sectors change

  const handleSectorChange = (event) => {
    const newSectorName = event.target.value;
    setSelectedSector(newSectorName);
    sectorConfig.setActiveSector(newSectorName);
    
    // Trigger dropdown updates for Doc numbering and Path compilation pages
    triggerDropdownUpdates('sector', newSectorName);
  };

  const handleOrganizationChange = (event) => {
    const newOrganizationName = event.target.value;
    setSelectedOrganization(newOrganizationName);
    organizationConfig.setActiveOrganization(newOrganizationName);
    
    // Trigger dropdown updates for Doc numbering and Path compilation pages
    triggerDropdownUpdates('organization', newOrganizationName);
  };

  // Function to trigger dropdown updates across the application
  const triggerDropdownUpdates = (changeType, newValue) => {
    console.log(`[Sector Management] Triggering dropdown updates for ${changeType}: ${newValue}`);
    
    // Dispatch custom events that other components can listen to
    window.dispatchEvent(new CustomEvent('accordionConfigChanged', {
      detail: {
        type: changeType,
        value: newValue,
        timestamp: Date.now()
      }
    }));
    
    // Also trigger specific events for document numbering and path compilation
    window.dispatchEvent(new CustomEvent('updateDocumentNumberingDropdowns', {
      detail: {
        type: changeType,
        value: newValue,
        timestamp: Date.now()
      }
    }));
    
    window.dispatchEvent(new CustomEvent('updatePathCompilationDropdowns', {
      detail: {
        type: changeType,
        value: newValue,
        timestamp: Date.now()
      }
    }));
    
    console.log(`[Sector Management] Dropdown update events dispatched for ${changeType}: ${newValue}`);
  };

  if (isLoading) {
    return (
      <div style={{ padding: '20px' }}>
        <h1>Organization and Sector Management</h1>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '20px',
      maxWidth: '1400px',
      margin: '0 auto'
    }}>
      {/* Header Section */}
      <div style={{ 
        marginBottom: '30px',
        textAlign: 'center',
        borderBottom: '2px solid #e0e0e0',
        paddingBottom: '20px'
      }}>
        <h1 style={{ 
          margin: '0 0 10px 0',
          color: '#2c3e50',
          fontSize: '2.5rem',
          fontWeight: '300'
        }}>
          Organization and Sector Management
        </h1>
        <p style={{ 
          margin: 0,
          color: '#666',
          fontSize: '1.1rem'
        }}>
          Manage and configure organizations and sectors for the application
        </p>
      </div>
      
      {/* Main Grid Layout */}
      <div style={{ 
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        {/* Sector Management Card */}
        <div style={{ 
          background: 'linear-gradient(135deg, #ff9a56 0%, #ff6b35 100%)',
          color: 'black',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease'
        }}>
          <div style={{ 
            display: 'flex',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '15px',
              fontSize: '20px'
            }}>
              🏢
            </div>
            <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Sector Management</h2>
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="sector-select" style={{ 
              display: 'block', 
              marginBottom: '8px', 
              fontWeight: '500',
              fontSize: '14px',
              opacity: '0.9'
            }}>
              Select Active Sector:
            </label>
            <select
              id="sector-select"
              value={selectedSector}
              onChange={handleSectorChange}
              style={{ 
                width: '100%',
                padding: '12px 15px', 
                borderRadius: '8px', 
                border: 'none',
                fontSize: '14px',
                backgroundColor: 'rgba(255,255,255,0.95)',
                color: '#333',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {sectors.map((sector) => (
                <option key={sector.sector_id} value={sector.sector_name}>
                  {sector.sector_name}
                </option>
              ))}
            </select>
          </div>
          
          <div style={{ 
            padding: '12px 15px',
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: '6px',
            fontSize: '14px'
          }}>
            <strong>Current Active:</strong> {selectedSector || 'None'}
          </div>
        </div>

        {/* Organization Management Card */}
        <div style={{ 
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          color: 'white',
          padding: '25px',
          borderRadius: '12px',
          boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease'
        }}>
          <div style={{ 
            display: 'flex',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '15px',
              fontSize: '20px'
            }}>
              🏛️
            </div>
            <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Organization Management</h2>
          </div>
          
          {organizations.length > 0 ? (
            <>
              <div style={{ marginBottom: '15px' }}>
                <label htmlFor="organization-select" style={{ 
                  display: 'block', 
                  marginBottom: '8px', 
                  fontWeight: '500',
                  fontSize: '14px',
                  opacity: '0.9'
                }}>
                  Select Active Organization:
                </label>
                <select
                  id="organization-select"
                  value={selectedOrganization}
                  onChange={handleOrganizationChange}
                  style={{ 
                    width: '100%',
                    padding: '12px 15px', 
                    borderRadius: '8px', 
                    border: 'none',
                    fontSize: '14px',
                    backgroundColor: 'rgba(255,255,255,0.95)',
                    color: '#333',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  {organizations.map((org) => (
                    <option key={org.organization_id} value={org.organization_name}>
                      {org.organization_name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div style={{ 
                padding: '12px 15px',
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderRadius: '6px',
                fontSize: '14px'
              }}>
                <strong>Current Active:</strong> {selectedOrganization || 'None'}
              </div>
            </>
          ) : (
            <div style={{ 
              padding: '15px',
              backgroundColor: 'rgba(255,255,255,0.1)',
              borderRadius: '8px',
              textAlign: 'center'
            }}>
              <p style={{ margin: 0, fontSize: '14px' }}>
                No organizations available for sector: <strong>{selectedSector}</strong>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Information Panel */}
      <div style={{ 
        background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        color: 'white',
        padding: '25px',
        borderRadius: '12px',
        boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
        marginBottom: '30px'
      }}>
        <div style={{ 
          display: 'flex',
          alignItems: 'center',
          marginBottom: '15px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255,255,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '15px',
            fontSize: '20px'
          }}>
            ℹ️
          </div>
          <h3 style={{ margin: 0, fontSize: '1.3rem' }}>Important Information</h3>
        </div>
        
        <div style={{ 
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '15px'
        }}>
          <div style={{ 
            padding: '15px',
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: '8px'
          }}>
            <strong>🔗 Filtering:</strong> Organizations are filtered based on the currently selected sector
          </div>
          <div style={{ 
            padding: '15px',
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: '8px'
          }}>
            <strong>🌐 Global Impact:</strong> Changes affect the active organization and sector throughout the application
          </div>
          <div style={{ 
            padding: '15px',
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: '8px'
          }}>
            <strong>🎯 Centralized:</strong> This is the only page where sector selection is available
          </div>
        </div>
      </div>

      {/* Document Numbering Configuration */}
      {selectedOrganization && (
        <div style={{ 
          backgroundColor: '#ffffff',
          border: '1px solid #e0e0e0',
          borderRadius: '12px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
          overflow: 'hidden'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
            padding: '20px',
            borderBottom: '1px solid #e0e0e0'
          }}>
            <div style={{ 
              display: 'flex',
              alignItems: 'center'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '15px',
                fontSize: '20px'
              }}>
                📋
              </div>
              <h2 style={{ 
                margin: 0, 
                color: '#2c3e50',
                fontSize: '1.5rem'
              }}>
                Document Numbering Configuration
              </h2>
            </div>
          </div>
          
          <div style={{ padding: '0' }}>
            <DocumentNumberingConfig 
              organizationId={organizations.find(org => org.organization_name === selectedOrganization)?.organization_id} 
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationAndSectorManagementPage;
