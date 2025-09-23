import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  Button,
  Alert,
  Row,
  Col,
  Badge,
  Spinner,
  Modal,
  Form,
  Accordion,
  Table,
  InputGroup,
  Dropdown,
  ProgressBar,
  Tabs,
  Tab,
  OverlayTrigger,
  Popover,
} from "react-bootstrap";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getSupabase } from "@common/js/auth/00175-supabase-client.js";
import "@common-css/pages/00105-travel-arrangements/00105-travel-arrangements.css";

/**
 * AUDIT SUMMARY - Travel Arrangements Bootstrap Usage Analysis
 * =============================================================
 *
 * PHASE 1: COMPONENT CLASSIFICATION (Following 02400 Bootstrap Guide)
 * -------------------------------------------------------------------
 *
 * ✅ SAFE BOOTSTRAP (Keep These):
 * - Card, Container, Row, Col (Layout & structure - excellent Bootstrap implementation)
 * - Alert (Conditional messages - good Bootstrap styling)
 * - Badge (Status indicators - appropriate Bootstrap usage)
 * - Spinner (Loading states - standard Bootstrap component)
 * - Accordion (UI expander - good Bootstrap functionality)
 * - Table (Data display - good Bootstrap styling)
 * - InputGroup (Form field grouping - good Bootstrap utility)
 *
 * 🔴 PROBLEMATIC COMPONENTS (Convert to Pure CSS/HTML):
 * - Button (High customization need - convert to hybrid approach)
 * - Modal (Rigid Bootstrap modal - may need custom styling for enterprise UX)
 * - Form (Some styling issues - evaluate per use case)
 * - Dropdown (Consistent custom button styling)
 * - ProgressBar, Tabs, Tab, OverlayTrigger, Popover (May be overuse)
 *
 * CONVERTED COMPONENTS ANALYSIS:
 * -----------------------------
 * - Buttons: 12+ instances throughout page - HIGH impact for conversion
 * - Modal buttons: 15+ instances in modal footers - HIGH custom styling need
 * - Table action buttons: 9 per row - CONSISTENT icon + text styling required
 * - Form styling: Mixed usage - some pure Bootstrap, some custom overrides
 */

const TravelArrangementsPage = () => {
  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  
  // Add development bypass for authentication
  const isDevelopment = window.location.hostname === 'localhost' || 
                       window.location.hostname === '127.0.0.1' ||
                       window.location.hostname.startsWith('192.168.') ||
                       window.location.hostname.startsWith('10.') ||
                       window.location.hostname.includes('.local');
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Travel booking states
  const [travelRequests, setTravelRequests] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showFlightBookingModal, setShowFlightBookingModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [templateName, setTemplateName] = useState("");
  
  // Form states
  const [formData, setFormData] = useState({
    purpose: "",
    travelers: [],
    accommodation: "",
    specialRequirements: "",
    citizenship: "",
    securityClearance: "",
    frequentTraveler: false,
    frequentFlyerNumbers: [],
    projectSite: "",
    projectId: "", // Add project ID field
    visaRequired: false,
    visaCheckCompleted: false,
    healthCheckRequired: false,
    healthCheckPassed: false,
    routePreferences: [],
    // Flight segments for complex itineraries
    flightSegments: [
      {
        id: 1,
        type: "outbound", // outbound, return, connection
        departureLocation: "",
        arrivalLocation: "",
        departureDate: "",
        departureTime: "",
        arrivalDate: "",
        arrivalTime: "",
        airline: "",
        flightNumber: "",
        frequentFlyerNumber: "",
        class: "economy", // economy, premium, business, first
        isDomestic: true,
        notes: ""
      }
    ],
    // Additional travel details
    tripEndDate: "",
    hasReturnLeg: false,
    returnSegments: [
      {
        id: 1,
        type: "return",
        departureLocation: "",
        arrivalLocation: "",
        departureDate: "",
        departureTime: "",
        arrivalDate: "",
        arrivalTime: "",
        airline: "",
        flightNumber: "",
        frequentFlyerNumber: "",
        class: "economy",
        isDomestic: true,
        notes: ""
      }
    ]
  });
  
  // Project states
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  
  // Routing system states
  const [airports, setAirports] = useState([]);
  const [helipads, setHelipads] = useState([]);
  const [groundRoutes, setGroundRoutes] = useState([]);
  const [hazardAlerts, setHazardAlerts] = useState([]);
  const [equipmentFilters, setEquipmentFilters] = useState([]);
  const [selectedRouteType, setSelectedRouteType] = useState('air');
  const [availableRoutes, setAvailableRoutes] = useState([]);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  
  // Toast notifications
  const [toasts, setToasts] = useState([]);
  
  // Show toast notification
  const showToast = (message, variant = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 5000);
  };
  
  // Initialize settings manager - simplified for deployment
  useEffect(() => {
    setIsSettingsInitialized(true); // Bypass initialization for production
    console.log('Settings initialization bypassed for deployment');
  }, []);
  
  // Initialize user data
  useEffect(() => {
    const initializeUser = async () => {
      try {
        console.log('[TRAVEL_AUTH] Starting user initialization...');
        const supabase = await getSupabase();
        console.log('[TRAVEL_AUTH] Supabase client obtained');
        
        // Wait for auth state to be ready
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        console.log('[TRAVEL_AUTH] Session check completed:', { hasSession: !!session, hasError: !!sessionError });
        
        if (sessionError && !isDevelopment) {
          console.log('[TRAVEL_AUTH] Session error in production:', sessionError);
          throw sessionError;
        }
        
        if (session?.user) {
          console.log('[TRAVEL_AUTH] User session found, fetching profile...');
          // Fetch user profile data
          const { data: userProfile, error: profileError } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('user_id', session.user.id)
            .single();
          
          console.log('[TRAVEL_AUTH] User profile fetch completed:', { hasProfile: !!userProfile, hasError: !!profileError });
          
          if (profileError) {
            console.log('[TRAVEL_AUTH] Profile fetch error:', profileError);
          }
          
          const user = {
            id: session.user.id,
            email: session.user.email,
            name: userProfile?.name || session.user.email.split('@')[0],
            role: userProfile?.role || 'User',
            projectSite: userProfile?.project_site || '',
            citizenship: userProfile?.citizenship || '',
            securityClearance: userProfile?.security_clearance || '',
            frequentTraveler: userProfile?.frequent_traveler || false,
            frequentFlyerNumbers: userProfile?.frequent_flyer_numbers || []
          };
          
          console.log('[TRAVEL_AUTH] Setting current user:', user);
          setCurrentUser(user);
          
          // Auto-populate form with user data
          setFormData(prev => ({
            ...prev,
            citizenship: user.citizenship,
            securityClearance: user.securityClearance,
            frequentTraveler: user.frequentTraveler,
            frequentFlyerNumbers: user.frequentFlyerNumbers,
            projectSite: user.projectSite,
          }));
        } else if (isDevelopment) {
          console.log('[TRAVEL_AUTH] No session found, using development mode mock user');
          // In development mode, create a mock user to bypass authentication
          const mockUser = {
            id: '550e8400-e29b-41d4-a716-446655440000', // Valid UUID format for dev mode
            email: 'dev@example.com',
            name: 'Development User',
            role: 'Developer',
            projectSite: 'Development Site',
            citizenship: 'South African',
            securityClearance: 'Basic',
            frequentTraveler: true,
            frequentFlyerNumbers: ['AA123456789']
          };
          
          console.log('[TRAVEL_AUTH] Setting mock user for development:', mockUser);
          setCurrentUser(mockUser);
          
          // Auto-populate form with mock user data
          setFormData(prev => ({
            ...prev,
            citizenship: mockUser.citizenship,
            securityClearance: mockUser.securityClearance,
            frequentTraveler: mockUser.frequentTraveler,
            frequentFlyerNumbers: mockUser.frequentFlyerNumbers,
            projectSite: mockUser.projectSite,
          }));
        } else {
          console.log('[TRAVEL_AUTH] No session found in production mode - user not authenticated');
        }
        
        console.log('[TRAVEL_AUTH] User initialization completed, setting loading to false');
        setIsLoading(false);
      } catch (error) {
        console.log('[TRAVEL_AUTH] User initialization error:', error);
        if (isDevelopment) {
          console.log('[TRAVEL_AUTH] Development mode - continuing despite error');
          setIsLoading(false);
        } else {
          setError("Failed to load user data: " + error.message);
          setIsLoading(false);
        }
      }
    };
    
    console.log('[TRAVEL_AUTH] User initialization useEffect triggered');
    initializeUser();
  }, [isDevelopment]);
  
  // Fetch projects
  useEffect(() => {
    const fetchProjects = async () => {
      if (!currentUser) return;
      
      try {
        setLoadingProjects(true);
        const supabase = await getSupabase();
        
        // Fetch projects
        const { data: projectsData, error: projectsError } = await supabase
          .from('projects')
          .select('id, name, project_type')
          .order('name');
        
        if (projectsError) {
          throw projectsError;
        }
        
        setProjects(projectsData || []);
      } catch (error) {
        setError("Failed to load projects");
      } finally {
        setLoadingProjects(false);
      }
    };
    
    if (currentUser) {
      fetchProjects();
    }
  }, [currentUser]);
  
  // Fetch routing data
  useEffect(() => {
    const fetchRoutingData = async () => {
      try {
        // Mock routing data - would be API calls in production
        setAirports([
          { id: 'air-001', name: 'OR Tambo International', code: 'JNB', hazards: [] },
          { id: 'air-002', name: 'Cape Town International', code: 'CPT', hazards: ['high winds'] }
        ]);
        
        setHelipads([
          { id: 'hel-001', name: 'Site A Helipad', coordinates: '-26.123,28.456', equipment: ['night_vision'] },
          { id: 'hel-002', name: 'Emergency Landing Zone', coordinates: '-26.234,28.567', equipment: [] }
        ]);
        
        setGroundRoutes([
          { id: 'grd-001', name: 'N1 Highway', type: 'road', hazards: ['construction'] },
          { id: 'grd-002', name: 'Mining Access Road', type: 'dirt', hazards: ['unstable_ground'] }
        ]);
        
        setHazardAlerts([
          { id: 'haz-001', type: 'weather', message: 'Sandstorm warning in Northern Cape', routes: ['grd-002'] },
          { id: 'haz-002', type: 'security', message: 'Increased activity in Gauteng region', routes: ['air-001'] }
        ]);
        
        setEquipmentFilters([
          { id: 'eq-002', name: 'All-Terrain Vehicles', requiredFor: ['grd-002'] },
          { id: 'eq-003', name: 'Security escort required', requiredFor: ['hel-001', 'grd-002'] },
          { id: 'eq-004', name: 'Pickup by driver required on arrival', requiredFor: [] }
        ]);
      } catch (error) {
        // Error loading routing data - continue with empty arrays
      }
    };
    
    fetchRoutingData();
  }, []);

  // Fetch travel requests and templates
  useEffect(() => {
    const fetchTravelData = async () => {
      console.log('[TRAVEL_REQUESTS] Starting travel requests fetch...');
      
      // Development mode bypass - fetch all requests for debugging
      const isDevMode = window.location.hostname === 'localhost' || 
                       window.location.hostname === '127.0.0.1' ||
                       window.location.hostname.startsWith('192.168.') ||
                       window.location.hostname.startsWith('10.') ||
                       window.location.hostname.includes('.local');
      
      console.log('[TRAVEL_REQUESTS] Environment check:', {
        isDevMode,
        hostname: window.location.hostname,
        currentUser: currentUser,
        currentUserExists: !!currentUser
      });
      
      if (!currentUser && !isDevMode) {
        console.log('[TRAVEL_REQUESTS] No user and not dev mode - skipping fetch');
        return;
      }
      
      try {
        const supabase = await getSupabase();
        console.log('[TRAVEL_REQUESTS] Supabase client initialized');
        
        let requestsQuery = supabase.from('travel_requests').select('*').order('created_at', { ascending: false });
        console.log('[TRAVEL_REQUESTS] Base query created');
        
        // In production, filter by user ID
        if (currentUser && !isDevMode) {
          console.log('[TRAVEL_REQUESTS] Production mode - filtering by user ID:', currentUser.id);
          requestsQuery = requestsQuery.eq('user_id', currentUser.id);
        } else if (isDevMode) {
          console.log('[TRAVEL_REQUESTS] Development mode - applying dev filters');
          // In dev mode, fetch records for mock user OR null user_id (existing test data)
          if (currentUser?.id) {
            console.log('[TRAVEL_REQUESTS] Dev mode with current user ID:', currentUser.id);
            const filterCondition = `user_id.eq.${currentUser.id},user_id.is.null`;
            requestsQuery = requestsQuery.or(filterCondition);
          } else {
            // If no current user ID, just fetch records with null user_id
            console.log('[TRAVEL_REQUESTS] Dev mode without user ID - fetching null user_id requests only');
            requestsQuery = requestsQuery.is('user_id', null);
          }
        }
        
        console.log('[TRAVEL_REQUESTS] Executing query...');
        // Fetch travel requests
        const { data: requestsData, error: requestsError } = await requestsQuery;
        
        console.log('[TRAVEL_REQUESTS] Query response:', {
          hasData: !!requestsData,
          dataLength: requestsData ? requestsData.length : 0,
          hasError: !!requestsError,
          error: requestsError
        });
        
        if (requestsError) {
          console.error('[TRAVEL_REQUESTS] Request fetch error:', requestsError);
          throw requestsError;
        }
        
        console.log('[TRAVEL_REQUESTS] Requests fetched successfully:', requestsData || []);
        setTravelRequests(requestsData || []);
      } catch (error) {
        console.error('[TRAVEL_REQUESTS] Request fetch failed with exception:', error);
        if (isDevelopment) {
          console.log('[TRAVEL_REQUESTS] Dev mode - setting empty requests due to error');
          setTravelRequests([]);
        } else {
          setError("Failed to load travel requests: " + error.message);
        }
      }
    };
    
    console.log('[TRAVEL_REQUESTS] Travel requests fetch useEffect triggered', {
      currentUser: currentUser,
      hasCurrentUser: !!currentUser
    });

    // Always fetch in dev mode, otherwise only when user is logged in
    const isDevMode = window.location.hostname === 'localhost' || 
                     window.location.hostname === '127.0.0.1' ||
                     window.location.hostname.startsWith('192.168.') ||
                     window.location.hostname.startsWith('10.') ||
                     window.location.hostname.includes('.local');
    
    console.log('[TRAVEL_REQUESTS] Fetch decision:', {
      shouldFetch: currentUser || isDevMode,
      currentUserExists: !!currentUser,
      isDevMode: isDevMode
    });
    
    if (currentUser || isDevMode) {
      console.log('[TRAVEL_REQUESTS] Initiating travel requests fetch');
      fetchTravelData();
    } else {
      console.log('[TRAVEL_REQUESTS] Skipping travel requests fetch - no user and not dev mode');
    }
  }, [currentUser]);

  // Fetch templates separately
  useEffect(() => {
    const fetchTemplates = async () => {
      console.log('[TRAVEL_TEMPLATES] Starting template fetch...');
      
      // TESTING MODE BYPASS - Allow template access without authentication
      const isTestingMode = true; // Force testing mode for deployment
      const isDevMode = window.location.hostname === 'localhost' || 
                       window.location.hostname === '127.0.0.1' ||
                       window.location.hostname.startsWith('192.168.') ||
                       window.location.hostname.startsWith('10.') ||
                       window.location.hostname.includes('.local');
      
      console.log('[TRAVEL_TEMPLATES] Environment check:', {
        isTestingMode,
        isDevMode,
        hostname: window.location.hostname,
        currentUser: currentUser,
        currentUserExists: !!currentUser
      });
      
      try {
        const supabase = await getSupabase();
        console.log('[TRAVEL_TEMPLATES] Supabase client initialized');
        
        let templatesQuery = supabase
          .from('travel_templates')
          .select('*')
          .order('created_at', { ascending: false });
        
        console.log('[TRAVEL_TEMPLATES] Base query created');

        if (isTestingMode) {
          console.log('[TRAVEL_TEMPLATES] TESTING MODE - fetching all templates');
          // In testing mode, fetch all templates regardless of user authentication
          // Don't apply any user filters
        } else if (currentUser && !isDevMode) {
          console.log('[TRAVEL_TEMPLATES] Production mode - filtering by user ID:', currentUser.id);
          templatesQuery = templatesQuery.or(`user_id.eq.${currentUser.id},user_id.is.null`);
        } else if (isDevMode) {
          console.log('[TRAVEL_TEMPLATES] Development mode - applying dev filters');
          // In dev mode, fetch templates for mock user OR null user_id (existing test data)
          if (currentUser?.id) {
            console.log('[TRAVEL_TEMPLATES] Dev mode with current user ID:', currentUser.id);
            const filterCondition = `user_id.eq.${currentUser.id},user_id.is.null`;
            templatesQuery = templatesQuery.or(filterCondition);
          } else {
            // If no current user ID, just fetch templates with null user_id
            console.log('[TRAVEL_TEMPLATES] Dev mode without user ID - fetching null user_id templates only');
            templatesQuery = templatesQuery.is('user_id', null);
          }
        } else {
          console.log('[TRAVEL_TEMPLATES] Production mode without user - no templates will be fetched');
          // In production without user, don't fetch anything
          setTemplates([]);
          return;
        }

        console.log('[TRAVEL_TEMPLATES] Executing query...');
        const { data: templatesData, error: templatesError } = await templatesQuery;
        
        console.log('[TRAVEL_TEMPLATES] Query response:', {
          hasData: !!templatesData,
          dataLength: templatesData ? templatesData.length : 0,
          hasError: !!templatesError,
          error: templatesError
        });
        
        if (templatesError) {
          console.error('[TRAVEL_TEMPLATES] Template fetch error:', templatesError);
          // In testing mode, just continue with empty templates on error
          if (!isTestingMode && !isDevMode) {
            throw new Error("Failed to load templates: " + templatesError.message);
          } else {
            console.log('[TRAVEL_TEMPLATES] Testing/Dev mode - setting empty templates due to error');
            setTemplates([]);
            return;
          }
        }
        
        console.log('[TRAVEL_TEMPLATES] Templates fetched successfully:', templatesData || []);
        setTemplates(templatesData || []);
      } catch (error) {
        console.error('[TRAVEL_TEMPLATES] Template fetch failed with exception:', error);
        if (isTestingMode) {
          console.log('[TRAVEL_TEMPLATES] Testing mode - continuing with empty templates despite error');
          setTemplates([]);
        } else {
          setError("Failed to load templates: " + error.message);
        }
      }
    };

    console.log('[TRAVEL_TEMPLATES] Template fetch useEffect triggered', {
      currentUser: currentUser,
      hasCurrentUser: !!currentUser
    });

    // In testing mode, always fetch templates regardless of authentication
    const isTestingMode = true; // Force testing mode for deployment
    const isDevMode = window.location.hostname === 'localhost' || 
                     window.location.hostname === '127.0.0.1' ||
                     window.location.hostname.startsWith('192.168.') ||
                     window.location.hostname.startsWith('10.') ||
                     window.location.hostname.includes('.local');
    
    console.log('[TRAVEL_TEMPLATES] Fetch decision:', {
      shouldFetch: isTestingMode || currentUser || isDevMode,
      currentUserExists: !!currentUser,
      isDevMode: isDevMode,
      isTestingMode: isTestingMode
    });
    
    if (isTestingMode || currentUser || isDevMode) {
      console.log('[TRAVEL_TEMPLATES] Initiating template fetch');
      fetchTemplates();
    } else {
      console.log('[TRAVEL_TEMPLATES] Skipping template fetch - no user and not dev/testing mode');
      setTemplates([]);
    }
  }, [currentUser]);
  
  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Save template
  const saveTemplate = async () => {
    if (!templateName.trim()) {
      showToast("Please enter a template name", "error");
      return;
    }
    
    try {
      const supabase = await getSupabase();
      
      // Prepare template data
      const templateData = {
        user_id: currentUser.id,
        name: templateName,
        purpose: formData.purpose,
        destination: formData.destination,
        travelers: formData.travelers,
        transport_mode: formData.transportMode,
        domestic_transport: formData.domesticTransport || null,
        international_transport: formData.internationalTransport || null,
        project_transport: formData.projectTransport || null,
        accommodation: formData.accommodation,
        special_requirements: formData.specialRequirements,
        citizenship: formData.citizenship,
        security_clearance: formData.securityClearance,
        frequent_traveler: formData.frequentTraveler,
        frequent_flyer_numbers: formData.frequentFlyerNumbers,
        project_site: formData.projectSite,
        visa_required: formData.visaRequired,
        visa_check_completed: formData.visaCheckCompleted,
        health_check_required: formData.healthCheckRequired,
        health_check_passed: formData.healthCheckPassed,
        departure_location: formData.departureLocation,
        arrival_location: formData.arrivalLocation,
        route_preferences: formData.routePreferences,
        flight_segments: formData.flightSegments,
        has_return_leg: formData.hasReturnLeg,
        return_segments: formData.returnSegments
      };
      
      // Insert the template
      const { data, error } = await supabase
        .from('travel_templates')
        .insert([templateData])
        .select()
        .single();
      
      if (error) {
        throw error;
      }
      
      // Add to local templates state
      setTemplates(prev => [data, ...prev]);
      showToast("Template saved successfully!", "success");
      setShowTemplateModal(false);
      setTemplateName("");
    } catch (error) {
      showToast("Failed to save template: " + error.message, "error");
    }
  };
  
  // Load template
  const loadTemplate = (template) => {
    setFormData({
      purpose: template.purpose || "",
      destination: template.destination || "",
      travelers: template.travelers || [],
      transportMode: template.transport_mode || "domestic",
      domesticTransport: template.domestic_transport || "",
      internationalTransport: template.international_transport || "",
      projectTransport: template.project_transport || "",
      accommodation: template.accommodation || "",
      specialRequirements: template.special_requirements || "",
      citizenship: template.citizenship || currentUser?.citizenship || "",
      securityClearance: template.security_clearance || currentUser?.securityClearance || "",
      frequentTraveler: template.frequent_traveler || currentUser?.frequentTraveler || false,
      frequentFlyerNumbers: template.frequent_flyer_numbers || currentUser?.frequentFlyerNumbers || [],
      projectSite: template.project_site || currentUser?.projectSite || "",
      visaRequired: template.visa_required || false,
      visaCheckCompleted: template.visa_check_completed || false,
      healthCheckRequired: template.health_check_required || false,
      healthCheckPassed: template.health_check_passed || false,
      routePreferences: template.route_preferences || [],
      flightSegments: template.flight_segments || [
        {
          id: 1,
          type: "outbound",
          departureLocation: "",
          arrivalLocation: "",
          departureDate: "",
          departureTime: "",
          arrivalDate: "",
          arrivalTime: "",
          airline: "",
          flightNumber: "",
          frequentFlyerNumber: "",
          class: "economy",
          isDomestic: true,
          notes: ""
        }
      ],
      tripEndDate: "",
      hasReturnLeg: template.has_return_leg || false,
      returnSegments: template.return_segments || [
        {
          id: 1,
          type: "return",
          departureLocation: "",
          arrivalLocation: "",
          departureDate: "",
          departureTime: "",
          arrivalDate: "",
          arrivalTime: "",
          airline: "",
          flightNumber: "",
          frequentFlyerNumber: "",
          class: "economy",
          isDomestic: true,
          notes: ""
        }
      ]
    });
    setShowBookingModal(true);
    showToast("Template loaded successfully!", "success");
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const supabase = await getSupabase();
      
      // Prepare the data for Supabase
      const requestData = {
        user_id: currentUser.id,
        purpose: formData.purpose,
        destination: formData.destination,
        start_date: formData.startDate,
        end_date: formData.endDate,
        travelers: formData.travelers,
        transport_mode: formData.transportMode,
        domestic_transport: formData.domesticTransport || null,
        international_transport: formData.internationalTransport || null,
        project_transport: formData.projectTransport || null,
        accommodation: formData.accommodation,
        special_requirements: formData.specialRequirements,
        citizenship: formData.citizenship,
        security_clearance: formData.securityClearance,
        frequent_traveler: formData.frequentTraveler,
        frequent_flyer_numbers: formData.frequentFlyerNumbers,
        project_site: formData.projectSite,
        visa_required: formData.visaRequired,
        visa_check_completed: formData.visaCheckCompleted,
        health_check_required: formData.healthCheckRequired,
        health_check_passed: formData.healthCheckPassed,
        route_preferences: formData.routePreferences,
        flight_segments: formData.flightSegments,
        has_return_leg: formData.hasReturnLeg,
        return_segments: formData.returnSegments,
        status: 'pending'
      };
      
      // Insert the travel request
      const { data, error } = await supabase
        .from('travel_requests')
        .insert([requestData])
        .select()
        .single();
      
      if (error) {
        throw error;
      }
      
      // Add the new request to the local state
      setTravelRequests(prev => [data, ...prev]);
      
      showToast("Travel request submitted successfully!", "success");
      setShowBookingModal(false);
      
      // Reset form
      setFormData({
        purpose: "",
        travelers: [],
        accommodation: "",
        specialRequirements: "",
        citizenship: currentUser?.citizenship || "",
        securityClearance: currentUser?.securityClearance || "",
        frequentTraveler: currentUser?.frequentTraveler || false,
        frequentFlyerNumbers: currentUser?.frequentFlyerNumbers || [],
        projectSite: currentUser?.projectSite || "",
        visaRequired: false,
        visaCheckCompleted: false,
        routePreferences: [],
        flightSegments: [
          {
            id: 1,
            type: "outbound",
            departureLocation: "",
            arrivalLocation: "",
            departureDate: "",
            departureTime: "",
            arrivalDate: "",
            arrivalTime: "",
            airline: "",
            flightNumber: "",
            frequentFlyerNumber: "",
            class: "economy",
            isDomestic: true,
            notes: ""
          }
        ],
        tripEndDate: "",
        hasReturnLeg: false,
        returnSegments: [
          {
            id: 1,
            type: "return",
            departureLocation: "",
            arrivalLocation: "",
            departureDate: "",
            departureTime: "",
            arrivalDate: "",
            arrivalTime: "",
            airline: "",
            flightNumber: "",
            frequentFlyerNumber: "",
            class: "economy",
            isDomestic: true,
            notes: ""
          }
        ]
      });
    } catch (error) {
      showToast("Failed to submit travel request: " + error.message, "error");
    }
  };
  
  // Handle book flight
  const handleBookFlight = (request) => {
    // Populate flight booking modal with request data
    console.log('Book flight requested for:', request);

    // Pre-populate flight segments with request data
    const prefilledFormData = {
      ...formData,
      purpose: request.purpose,
      destination: request.destination,
      startDate: request.startDate,
      endDate: request.endDate,
      travelers: request.travelers || [],
      transportMode: request.transportMode,
      domesticTransport: request.domesticTransport || "",
      internationalTransport: request.internationalTransport || "",
      projectTransport: request.projectTransport || "",
      accommodation: request.accommodation || "",
      specialRequirements: request.specialRequirements || "",
      citizenship: request.citizenship || currentUser?.citizenship || "",
      securityClearance: request.securityClearance || currentUser?.securityClearance || "",
      frequentTraveler: request.frequentTraveler || currentUser?.frequentTraveler || false,
      frequentFlyerNumbers: request.frequentFlyerNumbers || currentUser?.frequentFlyerNumbers || [],
      projectSite: request.projectSite || currentUser?.projectSite || "",
      visaRequired: request.visaRequired || false,
      visaCheckCompleted: request.visaCheckCompleted || false,
      healthCheckRequired: request.healthCheckRequired || false,
      healthCheckPassed: request.healthCheckPassed || false,
      routePreferences: request.routePreferences || []
    };

    setFormData(prefilledFormData);

    // Show the flight booking modal instead of the general booking modal
    setShowFlightBookingModal(true);

    // Toast notification
    showToast(`Flight booking modal opened for ${request.purpose}`, "info");
  };

  // Handle view details
  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };
  
  // Handle edit request
  const handleEditRequest = (request) => {
    setFormData({
      purpose: request.purpose,
      destination: request.destination,
      startDate: request.startDate,
      endDate: request.endDate,
      travelers: request.travelers || [],
      transportMode: request.transportMode,
      domesticTransport: request.domesticTransport || "",
      internationalTransport: request.internationalTransport || "",
      projectTransport: request.projectTransport || "",
      accommodation: request.accommodation,
      specialRequirements: request.specialRequirements || "",
      citizenship: request.citizenship || currentUser?.citizenship || "",
      securityClearance: request.securityClearance || currentUser?.securityClearance || "",
      frequentTraveler: request.frequentTraveler || currentUser?.frequentTraveler || false,
      frequentFlyerNumbers: request.frequentFlyerNumbers || currentUser?.frequentFlyerNumbers || [],
      projectSite: request.projectSite || currentUser?.projectSite || "",
      visaRequired: request.visaRequired || false,
      visaCheckCompleted: request.visaCheckCompleted || false,
      healthCheckRequired: request.healthCheckRequired || false,
      healthCheckPassed: request.healthCheckPassed || false,
      routePreferences: request.routePreferences || [],
      flightSegments: request.flightSegments || [
        {
          id: 1,
          type: "outbound",
          departureLocation: "",
          arrivalLocation: "",
          departureDate: "",
          departureTime: "",
          arrivalDate: "",
          arrivalTime: "",
          airline: "",
          flightNumber: "",
          frequentFlyerNumber: "",
          class: "economy",
          isDomestic: true,
          notes: ""
        }
      ],
      tripEndDate: request.tripEndDate || "",
      hasReturnLeg: request.hasReturnLeg || false,
      returnSegments: request.returnSegments || [
        {
          id: 1,
          type: "return",
          departureLocation: "",
          arrivalLocation: "",
          departureDate: "",
          departureTime: "",
          arrivalDate: "",
          arrivalTime: "",
          airline: "",
          flightNumber: "",
          frequentFlyerNumber: "",
          class: "economy",
          isDomestic: true,
          notes: ""
        }
      ]
    });
    setShowBookingModal(true);
  };
  
  // Filter travel requests
  const getFilteredRequests = () => {
    return travelRequests.filter(request => {
      // Search term filter
      const matchesSearch = searchTerm === "" || 
        request.purpose.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.destination.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Status filter
      const matchesStatus = statusFilter === "all" || request.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  };
  
  const filteredRequests = getFilteredRequests();

  // Calculate statistics
  const stats = {
    totalRequests: travelRequests.length,
    approvedRequests: travelRequests.filter(r => r.status === "approved").length,
    pendingRequests: travelRequests.filter(r => r.status === "pending").length,
    rejectedRequests: travelRequests.filter(r => r.status === "rejected").length,
  };

  // Comprehensive styles object following Bootstrap guide patterns
  const styles = {
    // Container/Layout
    container: {
      className: 'container-fluid vh-100 d-flex flex-column',
      style: {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        backgroundColor: '#f8f9fa',
        overflow: 'hidden'
      }
    },

    // Content Areas
    contentArea: {
      className: 'flex-grow-1 overflow-auto',
      style: {
        padding: '16px',
        minHeight: 0
      }
    },

    // Statistics Cards (Hybrid Bootstrap + Custom Styling)
    statsCard: {
      className: 'card h-100 shadow-sm',
      style: {
        border: 'none',
        borderRadius: '8px'
      }
    },

    statsIcon: {
      className: 'bi bi-airplane',
      style: {
        fontSize: '24px',
        marginRight: '8px'
      }
    },

    // Action Buttons (Pure CSS/HTML with mandatory icons)
    actionButton: {
      style: {
        padding: '4px 8px',
        borderRadius: '4px',
        border: '1px solid #ddd',
        backgroundColor: '#007bff',
        color: 'white',
        cursor: 'pointer',
        fontSize: '11px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        textDecoration: 'none',
        height: '24px',
        whiteSpace: 'nowrap',
        transition: 'all 0.2s ease'
      }
    },

    actionButtonHover: {
      style: {
        backgroundColor: '#0056b3',
        transform: 'scale(1.05)'
      }
    },

    // Button Icons
    buttonIcon: {
      className: 'bi bi-eye',
      style: {
        fontSize: '12px',
        marginRight: '4px'
      }
    },

    // Theme colors matching guide
    theme: {
      primary: '#007bff',
      secondary: '#6c757d',
      success: '#28a745',
      warning: '#ffc107',
      danger: '#dc3545',
      light: '#f8f9fa',
      dark: '#343a40'
    },

    // Design consistency
    shadows: {
      card: '0 2px 4px rgba(0,0,0,0.1)',
      hover: '0 4px 8px rgba(0,0,0,0.15)'
    },

    borderRadius: '8px',
    spacing: '16px',

    // Responsive Grid
    statsGrid: {
      style: {}
    },

    statsCol: {
      style: {}
    },

    // Actions Container
    actionsContainer: {
      className: 'd-flex align-items-center gap-1',
      style: {
        minWidth: '120px'
      }
    },

    // Actions Cell
    actionsCell: {
      className: 'd-flex align-items-center gap-1',
      style: {
        minWidth: '120px'
      }
    }
  };

  if (isLoading) {
    return (
      <div className="travel-arrangements-page">
        <div className="d-flex justify-content-center align-items-center" style={{ height: "100vh" }}>
          <Spinner animation="border" variant="primary" />
          <span className="ms-2">Loading travel arrangements...</span>
        </div>
      </div>
    );
  }
  
  return (
    <div className="travel-arrangements-page">
      <style>{`
        .travel-arrangements-page {
          --primary-color: #4A89DC;
          --secondary-color: #5D9CEC;
          --text-color: #000000;
          --bg-color: #f9fafb;
          --card-bg: #ffffff;
          --border-color: #e5e7eb;
          margin-top: 2rem;
          padding-top: 1rem;
          padding-left: 2rem;
          padding-right: 2rem;
          position: relative;
          z-index: 1;
          color: #000000 !important;
        }
        
        .travel-arrangements-page * {
          color: #000000 !important;
        }
        
        .settings-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02);
          transition: all 0.2s ease;
        }
        .settings-card:hover {
          box-shadow: 0 4px 6px rgba(0,0,0,0.03);
        }
        .settings-header {
          background: #4A89DC;
          color: white;
          border-radius: 8px 8px 0 0;
        }
        .form-label {
          font-weight: 500;
          color: var(--text-color);
          margin-bottom: 8px;
        }
        .btn-primary, .btn-outline-primary, .btn-secondary, .btn-outline-secondary {
          background: #ffa500 !important;
          border-color: #ffa500 !important;
          color: #000000 !important;
        }
        .btn-primary:hover, .btn-outline-primary:hover, .btn-secondary:hover, .btn-outline-secondary:hover {
          background: #ffb733 !important;
          border-color: #ffa500 !important;
          color: #000000 !important;
          box-shadow: 0 4px 8px rgba(255, 165, 0, 0.3) !important;
        }
        .card-body, .card-header, .card-title, .card-text {
          color: #000000 !important;
        }
        .text-muted {
          color: #6c757d !important;
        }
        .text-primary {
          color: #4A89DC !important;
        }
        .travel-card {
          transition: all 0.2s ease;
          cursor: pointer;
        }
        .travel-card:hover {
          box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        .travel-card.pending {
          border-left: 4px solid #ffc107;
          background-color: #fffef7;
        }
        .travel-card.approved {
          border-left: 4px solid #28a745;
          background-color: #f8fff8;
        }
        .travel-card.rejected {
          border-left: 4px solid #dc3545;
          background-color: #fff8f8;
        }
        .nav-tabs .nav-link.active {
          background-color: #4A89DC;
          border-color: #4A89DC;
          color: white !important;
        }
        .nav-tabs .nav-link {
          color: #4A89DC;
        }
        h4, h5, h6 {
          color: #000000 !important;
        }
        
        /* Modal styles for black text and orange buttons */
        .modal-content {
          color: #000000 !important;
          background-color: #ffffff !important;
        }
        .modal-header,
        .modal-body,
        .modal-footer {
          color: #000000 !important;
          background-color: #ffffff !important;
        }
        .modal .btn {
          background: #ffa500 !important; /* Light orange */
          border-color: #ffa500 !important;
          color: #000000 !important; /* Black text */
          font-weight: 600 !important;
        }
        .modal .btn:hover {
          background: #ffb733 !important; /* Slightly lighter orange on hover */
          border-color: #ffa500 !important;
          color: #000000 !important;
          box-shadow: 0 4px 8px rgba(255, 165, 0, 0.3) !important;
        }
        .modal .btn-secondary {
          background: rgba(255, 255, 255, 0.9) !important;
          border: 1px solid #ffa500 !important;
          color: #000000 !important;
        }
        .modal .btn-secondary:hover {
          background: #fff0e6 !important;
        }
        
        /* Template modal specific styles */
        .template-item {
          color: #000000 !important;
        }
        .template-item h4,
        .template-item p {
          color: #000000 !important;
        }
        
        /* Ensure all text in modals is black */
        .modal * {
          color: #000000 !important;
        }
        
        /* Travel booking modal custom styling for extra width - significantly wider */
.travel-booking-modal .modal-dialog {
  max-width: 99vw !important;
  width: 99vw !important;
  margin: 0.5rem auto !important;
  transform: none !important;
  position: relative !important;
  display: flex !important;
  align-items: center !important;
  min-height: calc(100vh - 1rem) !important;
}

.travel-booking-modal .modal-content {
  min-height: 85vh !important;
  max-height: 90vh !important;
  width: 100% !important;
  margin: 0 auto !important;
  border-radius: 8px !important;
}

.travel-booking-modal .modal-body {
  max-height: 85vh !important;
  overflow-y: auto !important;
  padding: 2rem !important;
}

/* Override Bootstrap modal positioning */
.travel-booking-modal.modal {
  padding-left: 0 !important;
  padding-right: 0 !important;
}

.travel-booking-modal.modal .modal-dialog {
  margin-left: auto !important;
  margin-right: auto !important;
  transform: none !important;
}

/* Improved field sizing and spacing */
.travel-booking-modal .form-control,
.travel-booking-modal .form-select {
  width: 100% !important;
  max-width: 100% !important;
}

.travel-booking-modal .row {
  --bs-gutter-x: 1.5rem;
  --bs-gutter-y: 1rem;
}

.travel-booking-modal .flight-segment-container {
  margin-bottom: 1.5rem !important;
}

/* Force center alignment for all screen sizes */
@media (min-width: 576px) {
  .travel-booking-modal .modal-dialog {
    max-width: 99vw !important;
    width: 99vw !important;
    margin: 0.5rem auto !important;
  }
}

@media (min-width: 768px) {
  .travel-booking-modal .modal-dialog {
    max-width: 99vw !important;
    width: 99vw !important;
    margin: 0.5rem auto !important;
  }
}

@media (min-width: 992px) {
  .travel-booking-modal .modal-dialog {
    max-width: 99vw !important;
    width: 99vw !important;
    margin: 0.5rem auto !important;
  }
}

@media (min-width: 1200px) {
  .travel-booking-modal .modal-dialog {
    max-width: 99vw !important;
    width: 99vw !important;
    margin: 0.5rem auto !important;
  }
}

@media (min-width: 1400px) {
  .travel-booking-modal .modal-dialog {
    max-width: 99vw !important;
    width: 99vw !important;
    margin: 0.5rem auto !important;
  }
}
        .travel-booking-modal .form-select {
          min-width: 100% !important;
          width: 100% !important;
        }
        
        /* Flight segment styling for better visibility */
        .travel-booking-modal .flight-segment-container {
          background: rgba(248, 249, 250, 0.8) !important;
          border: 1px solid #dee2e6 !important;
          border-radius: 8px !important;
          padding: 1.5rem !important;
          margin-bottom: 1rem !important;
        }
        
        .travel-booking-modal .flight-segment-header {
          background: #ffa500 !important;
          color: #000000 !important;
          padding: 0.5rem 1rem !important;
          border-radius: 6px !important;
          margin-bottom: 1rem !important;
          font-weight: 600 !important;
        }
        
        /* Date and time fields need extra width consideration */
        .travel-booking-modal .form-control[type="date"],
        .travel-booking-modal .form-control[type="time"] {
          min-width: 140px !important;
        }
        
        @media (max-width: 768px) {
          .travel-arrangements-page {
            padding-left: 1rem;
            padding-right: 1rem;
          }
          
          .travel-booking-modal .modal-dialog {
            max-width: 99vw !important;
            width: 99vw !important;
            margin: 0.5rem auto !important;
          }
          
          .travel-booking-modal .modal-body {
            padding: 1rem !important;
          }
          
          /* On mobile, ensure date/time fields are still usable */
          .travel-booking-modal .form-control[type="date"],
          .travel-booking-modal .form-control[type="time"] {
            min-width: 120px !important;
          }
        }
        
        /* Extra wide breakpoint for large screens */
        @media (min-width: 1400px) {
          .travel-booking-modal .modal-dialog {
            max-width: 99vw !important;
            width: 99vw !important;
          }
        }
      `}</style>
      
      {/* Accordion Component */}
      {isSettingsInitialized && settingsManager ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <div className="settings-card p-3 mb-4">
          <p className="text-muted">Settings not initialized. Accordion menu unavailable.</p>
        </div>
      )}
      
      {/* HEADER - HYBRID APPROACH: Bootstrap layout + Pure CSS/HTML buttons */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-4 settings-card">
        <div>
          <h4
            className="mb-0"
            style={{
              color: "var(--text-color)",
              fontWeight: "600",
            }}
          >
            <i className="bi bi-airplane me-2" style={styles.buttonIcon.style}></i>
            Travel Arrangements
          </h4>
          <p className="mb-0 text-muted small">
            Secure, role-based travel booking platform for international construction project teams
          </p>
        </div>
        <div className="d-flex gap-3">
          {/* BOOK TRAVEL BUTTON - Pure CSS/HTML with mandatory icon */}
          <button
            className=""
            title="Book new travel"
            onClick={() => setShowBookingModal(true)}
            style={styles.actionButton.style}
            onMouseOver={(e) => {
              Object.assign(e.target.style, styles.actionButtonHover.style);
            }}
            onMouseOut={(e) => {
              Object.assign(e.target.style, styles.actionButton.style);
            }}
          >
            <i className="bi bi-plus-circle" style={styles.buttonIcon.style}></i>
            <span>Book Travel</span>
          </button>

          {/* MANAGE TEMPLATES BUTTON - Pure CSS/HTML with mandatory icon */}
          <button
            className=""
            title="Manage templates"
            onClick={() => setShowTemplateModal(true)}
            style={{
              ...styles.actionButton.style,
              backgroundColor: 'transparent',
              color: styles.theme.primary,
              borderColor: styles.theme.primary
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = '#e7f3ff';
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = 'transparent';
            }}
          >
            <i className="bi bi-collection" style={styles.buttonIcon.style}></i>
            <span>Manage Templates</span>
          </button>
        </div>
      </div>
      
      {/* Status Messages */}
      {error && (
        <Alert
          variant="danger"
          dismissible
          onClose={() => setError(null)}
          className="mb-4"
        >
          {error}
        </Alert>
      )}
      
      {/* TRAVEL SUMMARY CARDS - HYBRID APPROACH: Bootstrap Cards + Custom Icons & Theme Colors */}
      <Row className="g-4 mb-4" style={styles.statsGrid.style}>
        {/* TOTAL REQUESTS CARD */}
        <Col md={3} style={styles.statsCol.style}>
          <div className={styles.statsCard.className} style={styles.statsCard.style}>
            <div style={{
              ...styles.statsIcon.style,
              color: styles.theme.primary
            }}>
              <i className="bi bi-airplane"></i>
            </div>
            <h6 className="mb-1" style={{ color: '#495057' }}>Total Requests</h6>
            <h4 className="mb-0" style={{ color: styles.theme.primary }}>{stats.totalRequests}</h4>
            <small style={{ color: '#6c757d' }}>All travel requests</small>
          </div>
        </Col>

        {/* APPROVED REQUESTS CARD */}
        <Col md={3} style={styles.statsCol.style}>
          <div className={styles.statsCard.className} style={styles.statsCard.style}>
            <div style={{
              ...styles.statsIcon.style,
              color: styles.theme.success
            }}>
              <i className="bi bi-check-circle"></i>
            </div>
            <h6 className="mb-1" style={{ color: '#495057' }}>Approved</h6>
            <h4 className="mb-0" style={{ color: styles.theme.success }}>{stats.approvedRequests}</h4>
            <small style={{ color: '#6c757d' }}>Confirmed bookings</small>
          </div>
        </Col>

        {/* PENDING REQUESTS CARD */}
        <Col md={3} style={styles.statsCol.style}>
          <div className={styles.statsCard.className} style={styles.statsCard.style}>
            <div style={{
              ...styles.statsIcon.style,
              color: styles.theme.warning
            }}>
              <i className="bi bi-clock-history"></i>
            </div>
            <h6 className="mb-1" style={{ color: '#495057' }}>Pending</h6>
            <h4 className="mb-0" style={{ color: styles.theme.warning }}>{stats.pendingRequests}</h4>
            <small style={{ color: '#6c757d' }}>Awaiting approval</small>
          </div>
        </Col>

        {/* REJECTED REQUESTS CARD */}
        <Col md={3} style={styles.statsCol.style}>
          <div className={styles.statsCard.className} style={styles.statsCard.style}>
            <div style={{
              ...styles.statsIcon.style,
              color: styles.theme.danger
            }}>
              <i className="bi bi-x-circle"></i>
            </div>
            <h6 className="mb-1" style={{ color: '#495057' }}>Rejected</h6>
            <h4 className="mb-0" style={{ color: styles.theme.danger }}>{stats.rejectedRequests}</h4>
            <small style={{ color: '#6c757d' }}>Declined requests</small>
          </div>
        </Col>
      </Row>
      
      {/* Filters and Controls */}
      <div className="settings-card p-3 mb-4">
        <Row className="g-2">
          <Col md={6}>
            <InputGroup size="sm">
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search travel requests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>
          <Col md={3}>
            <Form.Select
              size="sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </Form.Select>
          </Col>
          <Col md={3}>
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
              }}
              className="w-100"
            >
              Clear Filters
            </Button>
          </Col>
        </Row>
      </div>
      
      {/* Travel Requests List */}
      <div className="settings-card mb-4">
        <div className="p-3">
          <h5 className="mb-3">
            <i className="bi bi-list-ul me-2"></i>Travel Requests
          </h5>
          
          {filteredRequests.length === 0 ? (
            <div className="text-center py-4">
              <div style={{
                fontSize: '3rem',
                color: '#6c757d',
                marginBottom: '12px',
                display: 'block'
              }}>
                <i className="bi bi-airplane"></i>
              </div>
              <p style={{ color: '#6c757d' }}>No travel requests found.</p>
              <button
                className=""
                onClick={() => setShowBookingModal(true)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: '1px solid #007bff',
                  backgroundColor: '#007bff',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.2s ease',
                  textDecoration: 'none'
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = '#0056b3';
                  e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = '#007bff';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                <i className="bi bi-plus-circle" style={{ fontSize: '16px' }}></i>
                <span>Book Your First Travel</span>
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>Purpose</th>
                    <th>Destination</th>
                    <th>Dates</th>
                    <th>Travelers</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.map((request) => (
                    <tr key={request.id} className={`travel-card ${request.status}`}>
                      <td>
                        <strong>{request.purpose}</strong>
                        <br />
                        <small className="text-muted">{request.transportMode}</small>
                      </td>
                      <td>{request.destination}</td>
                      <td>
                        {request.startDate} to {request.endDate}
                      </td>
                      <td>
                        {request.travelers.join(", ")}
                      </td>
                      <td>
                        <Badge 
                          bg={
                            request.status === "approved" ? "success" : 
                            request.status === "pending" ? "warning" : 
                            "danger"
                          }
                        >
                          {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                        </Badge>
                      </td>
                      <td style={styles.actionsCell.style}>
                        <div className={styles.actionsCell.className}>
                          {/* VIEW DETAILS BUTTON - Pure CSS/HTML with mandatory icon */}
                          <button
                            className=""
                            title="View details"
                            onClick={() => handleViewDetails(request)}
                            style={{
                              ...styles.actionButton.style,
                              backgroundColor: 'transparent',
                              color: styles.theme.primary,
                              borderColor: styles.theme.primary,
                              padding: '2px 6px',
                              fontSize: '11px',
                              height: '24px'
                            }}
                            onMouseOver={(e) => {
                              e.target.style.backgroundColor = '#e7f3ff';
                            }}
                            onMouseOut={(e) => {
                              e.target.style.backgroundColor = 'transparent';
                            }}
                          >
                            <i className={styles.buttonIcon.className} style={styles.buttonIcon.style}></i>
                            <span>View</span>
                          </button>

                          {/* BOOK FLIGHT BUTTON - Pure CSS/HTML with mandatory icon */}
                          <button
                            className=""
                            title="Book flight"
                            onClick={() => handleBookFlight(request)}
                            style={{
                              ...styles.actionButton.style,
                              backgroundColor: 'transparent',
                              color: styles.theme.success,
                              borderColor: styles.theme.success,
                              padding: '2px 6px',
                              fontSize: '11px',
                              height: '24px'
                            }}
                            onMouseOver={(e) => {
                              e.target.style.backgroundColor = '#e8f5e8';
                            }}
                            onMouseOut={(e) => {
                              e.target.style.backgroundColor = 'transparent';
                            }}
                          >
                            <i className="bi bi-airplane" style={styles.buttonIcon.style}></i>
                            <span>Book</span>
                          </button>

                          {/* EDIT REQUEST BUTTON - Pure CSS/HTML with mandatory icon */}
                          <button
                            className=""
                            title="Edit request"
                            onClick={() => handleEditRequest(request)}
                            style={{
                              ...styles.actionButton.style,
                              backgroundColor: 'transparent',
                              color: styles.theme.secondary,
                              borderColor: styles.theme.secondary,
                              padding: '2px 6px',
                              fontSize: '11px',
                              height: '24px'
                            }}
                            onMouseOver={(e) => {
                              e.target.style.backgroundColor = '#f8f9fa';
                            }}
                            onMouseOut={(e) => {
                              e.target.style.backgroundColor = 'transparent';
                            }}
                          >
                            <i className="bi bi-pencil" style={styles.buttonIcon.style}></i>
                            <span>Edit</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </div>
      </div>
      
      {/* Toast Notifications */}
      <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 1050 }}>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast show mb-2 bg-${toast.variant} text-white`}
            role="alert"
          >
            <div className="toast-body">
              {toast.message}
            </div>
          </div>
        ))}
      </div>
      
      {/* Booking Modal */}
      <Modal
        show={showBookingModal}
        onHide={() => setShowBookingModal(false)}
        size="xl"
        className="travel-booking-modal"
      >
        <Modal.Header style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)', position: 'relative' }}>
          <Modal.Title style={{ color: '#000000' }}>
            <i className="bi bi-airplane me-2"></i>
            {formData.purpose ? "Edit Travel Request" : "New Travel Request"}
          </Modal.Title>
          <button
            onClick={() => setShowBookingModal(false)}
            style={{
              position: 'absolute',
              right: '15px',
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'white',
              border: '2px solid #ffa500',
              borderRadius: '6px',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              color: '#ffa500',
              fontSize: '16px'
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = '#fff8f2';
              e.target.style.color = '#ffb733';
              e.target.style.borderColor = '#ffb733';
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = 'white';
              e.target.style.color = '#ffa500';
              e.target.style.borderColor = '#ffa500';
            }}
            aria-label="Close modal"
          >
            <i className="bi bi-x-circle"></i>
          </button>
        </Modal.Header>
        <Modal.Body style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
          <Form onSubmit={handleSubmit}>
            {/* Routing Configuration */}
            <div className="mb-4 p-3 border rounded">
              <h6 className="mb-3">
                <i className="bi bi-signpost-split me-2"></i>
                Route Configuration
              </h6>
              
              <Form.Group className="mb-3">
                <Form.Label>Transport Type</Form.Label>
                <Form.Select
                  value={selectedRouteType}
                  onChange={(e) => setSelectedRouteType(e.target.value)}
                >
                  <option value="air">Air Transport</option>
                  <option value="ground">Ground Transport</option>
                  <option value="special">Specialized Transport</option>
                </Form.Select>
              </Form.Group>

              {selectedRouteType === 'air' && (
                <Form.Group className="mb-3">
                  <Form.Label>Select Airport/Helipad</Form.Label>
                  <Form.Select
                    name="airRoute"
                    value={formData.airRoute || ''}
                    onChange={handleInputChange}
                  >
                    <option value="">Select airport/helipad</option>
                    {airports.map(airport => (
                      <option key={airport.id} value={airport.id}>
                        {airport.name} ({airport.code})
                      </option>
                    ))}
                    {helipads.map(helipad => (
                      <option key={helipad.id} value={helipad.id}>
                        {helipad.name} (Helipad)
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              )}

              {selectedRouteType === 'ground' && (
                <Form.Group className="mb-3">
                  <Form.Label>Select Ground Route</Form.Label>
                  <Form.Select
                    name="groundRoute"
                    value={formData.groundRoute || ''}
                    onChange={handleInputChange}
                  >
                    <option value="">Select ground route</option>
                    {groundRoutes.map(route => (
                      <option key={route.id} value={route.id}>
                        {route.name} ({route.type})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              )}

              <Form.Group className="mb-3">
                <Form.Label>Hazard Alerts</Form.Label>
                {hazardAlerts.map(hazard => (
                  <Form.Check 
                    key={hazard.id}
                    type="checkbox"
                    label={`${hazard.type}: ${hazard.message}`}
                    checked={formData.routePreferences && Array.isArray(formData.routePreferences) ? formData.routePreferences.includes(hazard.id) : false}
                    onChange={(e) => {
                      const preferences = e.target.checked
                        ? [...(formData.routePreferences || []), hazard.id]
                        : (formData.routePreferences || []).filter(id => id !== hazard.id);
                      setFormData(prev => ({ ...prev, routePreferences: preferences }));
                    }}
                  />
                ))}
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Required Equipment</Form.Label>
                {equipmentFilters.map(equipment => (
                  <Form.Check
                    key={equipment.id}
                    type="checkbox"
                    label={equipment.name}
                    checked={formData.routePreferences && Array.isArray(formData.routePreferences) ? formData.routePreferences.includes(equipment.id) : false}
                    onChange={(e) => {
                      const preferences = e.target.checked
                        ? [...(formData.routePreferences || []), equipment.id]
                        : (formData.routePreferences || []).filter(id => id !== equipment.id);
                      setFormData(prev => ({ ...prev, routePreferences: preferences }));
                    }}
                  />
                ))}
              </Form.Group>
            </div>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Purpose of Travel</Form.Label>
                  <Form.Select
                    name="purpose"
                    value={formData.purpose}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select purpose</option>
                    <option value="site-inspection">Site Inspection</option>
                    <option value="client-meeting">Client Meeting</option>
                    <option value="training">Training</option>
                    <option value="conference">Conference</option>
                    <option value="equipment-delivery">Equipment Delivery</option>
                    <option value="other">Other</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Transport Mode</Form.Label>
                  <Form.Select
                    name="transportMode"
                    value={formData.transportMode}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="domestic">Domestic</option>
                    <option value="international">International</option>
                    <option value="project-specific">Project Specific</option>
                  </Form.Select>
                </Form.Group>
                
                {/* Domestic Transport Options */}
                {formData.transportMode === "domestic" && (
                  <Form.Group className="mb-3">
                    <Form.Label>Domestic Transport Type</Form.Label>
                    <Form.Select
                      name="domesticTransport"
                      value={formData.domesticTransport}
                      onChange={handleInputChange}
                    >
                      <option value="">Select domestic transport</option>
                      <option value="rental_vehicle">Rental Vehicle</option>
                      <option value="heavy_machinery_transport">Heavy Machinery Transport</option>
                      <option value="regional_flight">Regional Flight</option>
                      <option value="rail">Rail</option>
                    </Form.Select>
                  </Form.Group>
                )}
                
                {/* International Transport Options */}
                {formData.transportMode === "international" && (
                  <>
                    <Form.Group className="mb-3">
                      <Form.Label>International Transport Type</Form.Label>
                      <Form.Select
                        name="internationalTransport"
                        value={formData.internationalTransport}
                        onChange={handleInputChange}
                      >
                        <option value="">Select international transport</option>
                        <option value="flight">Flight (with visa check)</option>
                        <option value="maritime">Maritime</option>
                        <option value="cross_border_rail">Cross-border Rail</option>
                      </Form.Select>
                    </Form.Group>
                    
                    {/* Visa Check Section */}
                    <Form.Group className="mb-3">
                      <Form.Label>Visa Requirements</Form.Label>
                      <Form.Check
                        type="checkbox"
                        label="Visa Required"
                        name="visaRequired"
                        checked={formData.visaRequired}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          visaRequired: e.target.checked
                        }))}
                      />
                      {formData.visaRequired && (
                        <Form.Check
                          type="checkbox"
                          label="Visa Check Completed"
                          name="visaCheckCompleted"
                          checked={formData.visaCheckCompleted}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            visaCheckCompleted: e.target.checked
                          }))}
                        />
                      )}
                    </Form.Group>
                    
                    {/* Health Check Section */}
                    <Form.Group className="mb-3">
                      <Form.Label>Health Requirements</Form.Label>
                      <Form.Check
                        type="checkbox"
                        label="Health Check Required"
                        name="healthCheckRequired"
                        checked={formData.healthCheckRequired}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          healthCheckRequired: e.target.checked
                        }))}
                      />
                      {formData.healthCheckRequired && (
                        <Form.Check
                          type="checkbox"
                          label="Health Check Passed"
                          name="healthCheckPassed"
                          checked={formData.healthCheckPassed}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            healthCheckPassed: e.target.checked
                          }))}
                        />
                      )}
                    </Form.Group>
                  </>
                )}
                
                {/* Project Transport Options */}
                {formData.transportMode === "project-specific" && (
                  <Form.Group className="mb-3">
                    <Form.Label>Project Transport Type</Form.Label>
                    <Form.Select
                      name="projectTransport"
                      value={formData.projectTransport}
                      onChange={handleInputChange}
                    >
                      <option value="">Select project transport</option>
                      <option value="charter_flight">Charter Flight</option>
                      <option value="helipad">Helipad Transport</option>
                      <option value="barge">Barge Transport</option>
                      <option value="convoy">Convoy Details</option>
                    </Form.Select>
                  </Form.Group>
                )}
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Destination</Form.Label>
                  <Form.Control
                    type="text"
                    name="destination"
                    value={formData.destination}
                    onChange={handleInputChange}
                    placeholder="Enter destination"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Accommodation</Form.Label>
                  <Form.Control
                    type="text"
                    name="accommodation"
                    value={formData.accommodation}
                    onChange={handleInputChange}
                    placeholder="Enter accommodation details"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>End Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Travelers</Form.Label>
              <Form.Control
                type="text"
                name="travelers"
                value={formData.travelers.join(", ")}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  travelers: e.target.value.split(",").map(t => t.trim()).filter(t => t)
                }))}
                placeholder="Enter names separated by commas"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Citizenship</Form.Label>
              <Form.Control
                type="text"
                name="citizenship"
                value={formData.citizenship}
                onChange={handleInputChange}
                placeholder="Enter citizenship"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Security Clearance</Form.Label>
              <Form.Control
                type="text"
                name="securityClearance"
                value={formData.securityClearance}
                onChange={handleInputChange}
                placeholder="Enter security clearance level"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Frequent Traveler"
                name="frequentTraveler"
                checked={formData.frequentTraveler}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  frequentTraveler: e.target.checked
                }))}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Frequent Flyer Numbers</Form.Label>
              <Form.Control
                type="text"
                name="frequentFlyerNumbers"
                value={formData.frequentFlyerNumbers.join(", ")}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  frequentFlyerNumbers: e.target.value.split(",").map(n => n.trim()).filter(n => n)
                }))}
                placeholder="Enter frequent flyer numbers separated by commas"
              />
            </Form.Group>
            
            {/* Complex Flight Itinerary Section */}
            <div className="mb-4 p-3 border rounded bg-light">
              <h6 className="mb-3">
                <i className="bi bi-airplane-engines me-2"></i>
                Flight Itinerary
              </h6>
              
              {/* Outbound Flight Segments */}
              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="mb-0">Outbound Flights</h6>
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    onClick={() => {
                      const newSegment = {
                        id: Date.now(),
                        type: "outbound",
                        departureLocation: "",
                        arrivalLocation: "",
                        departureDate: "",
                        departureTime: "",
                        arrivalDate: "",
                        arrivalTime: "",
                        airline: "",
                        flightNumber: "",
                        frequentFlyerNumber: "",
                        class: "economy",
                        isDomestic: true,
                        notes: ""
                      };
                      setFormData(prev => ({
                        ...prev,
                        flightSegments: [...prev.flightSegments, newSegment]
                      }));
                    }}
                  >
                    <i className="bi bi-plus-circle me-1"></i>Add Segment
                  </Button>
                </div>
                
                {formData.flightSegments.map((segment, index) => (
                  <div key={segment.id} className="mb-3 p-3 border rounded bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <strong>Flight Segment {index + 1}</strong>
                      {formData.flightSegments.length > 1 && (
                        <Button 
                          variant="outline-danger" 
                          size="sm" 
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              flightSegments: prev.flightSegments.filter(s => s.id !== segment.id)
                            }));
                          }}
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      )}
                    </div>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label>Departure Location</Form.Label>
                          <Form.Control
                            type="text"
                            value={segment.departureLocation}
                            onChange={(e) => {
                              const newSegments = [...formData.flightSegments];
                              newSegments[index].departureLocation = e.target.value;
                              setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                            }}
                            placeholder="e.g., Johannesburg"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label>Arrival Location</Form.Label>
                          <Form.Control
                            type="text"
                            value={segment.arrivalLocation}
                            onChange={(e) => {
                              const newSegments = [...formData.flightSegments];
                              newSegments[index].arrivalLocation = e.target.value;
                              setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                            }}
                            placeholder="e.g., Cape Town"
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Row>
                      <Col md={3}>
                        <Form.Group className="mb-2">
                          <Form.Label>Departure Date</Form.Label>
                          <Form.Control
                            type="date"
                            value={segment.departureDate}
                            onChange={(e) => {
                              const newSegments = [...formData.flightSegments];
                              newSegments[index].departureDate = e.target.value;
                              setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                            }}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={3}>
                        <Form.Group className="mb-2">
                          <Form.Label>Departure Time</Form.Label>
                          <Form.Control
                            type="time"
                            value={segment.departureTime}
                            onChange={(e) => {
                              const newSegments = [...formData.flightSegments];
                              newSegments[index].departureTime = e.target.value;
                              setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                            }}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={3}>
                        <Form.Group className="mb-2">
                          <Form.Label>Arrival Date</Form.Label>
                          <Form.Control
                            type="date"
                            value={segment.arrivalDate}
                            onChange={(e) => {
                              const newSegments = [...formData.flightSegments];
                              newSegments[index].arrivalDate = e.target.value;
                              setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                            }}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={3}>
                        <Form.Group className="mb-2">
                          <Form.Label>Arrival Time</Form.Label>
                          <Form.Control
                            type="time"
                            value={segment.arrivalTime}
                            onChange={(e) => {
                              const newSegments = [...formData.flightSegments];
                              newSegments[index].arrivalTime = e.target.value;
                              setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                            }}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Row>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label>Airline</Form.Label>
                          <Form.Control
                            type="text"
                            value={segment.airline}
                            onChange={(e) => {
                              const newSegments = [...formData.flightSegments];
                              newSegments[index].airline = e.target.value;
                              setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                            }}
                            placeholder="e.g., South African Airways"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label>Flight Number</Form.Label>
                          <Form.Control
                            type="text"
                            value={segment.flightNumber}
                            onChange={(e) => {
                              const newSegments = [...formData.flightSegments];
                              newSegments[index].flightNumber = e.target.value;
                              setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                            }}
                            placeholder="e.g., SA123"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group className="mb-2">
                          <Form.Label>Class</Form.Label>
                          <Form.Select
                            value={segment.class}
                            onChange={(e) => {
                              const newSegments = [...formData.flightSegments];
                              newSegments[index].class = e.target.value;
                              setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                            }}
                          >
                            <option value="economy">Economy</option>
                            <option value="premium">Premium Economy</option>
                            <option value="business">Business</option>
                            <option value="first">First Class</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label>Frequent Flyer Number</Form.Label>
                          <Form.Control
                            type="text"
                            value={segment.frequentFlyerNumber}
                            onChange={(e) => {
                              const newSegments = [...formData.flightSegments];
                              newSegments[index].frequentFlyerNumber = e.target.value;
                              setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                            }}
                            placeholder="e.g., AA123456789"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="d-block">Flight Type</Form.Label>
                          <Form.Check
                            inline
                            type="radio"
                            label="Domestic"
                            name={`domestic-${segment.id}`}
                            checked={segment.isDomestic}
                            onChange={() => {
                              const newSegments = [...formData.flightSegments];
                              newSegments[index].isDomestic = true;
                              setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                            }}
                          />
                          <Form.Check
                            inline
                            type="radio"
                            label="International"
                            name={`domestic-${segment.id}`}
                            checked={!segment.isDomestic}
                            onChange={() => {
                              const newSegments = [...formData.flightSegments];
                              newSegments[index].isDomestic = false;
                              setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                            }}
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Form.Group className="mb-2">
                      <Form.Label>Notes</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        value={segment.notes}
                        onChange={(e) => {
                          const newSegments = [...formData.flightSegments];
                          newSegments[index].notes = e.target.value;
                          setFormData(prev => ({ ...prev, flightSegments: newSegments }));
                        }}
                        placeholder="Any special notes for this segment"
                      />
                    </Form.Group>
                  </div>
                ))}
              </div>
              
              {/* Return Flight Segments */}
              <div className="mb-3">
                <Form.Check
                  type="switch"
                  label="Add Return Flight"
                  checked={formData.hasReturnLeg}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, hasReturnLeg: e.target.checked }));
                  }}
                  className="mb-3"
                />
                
                {formData.hasReturnLeg && (
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h6 className="mb-0">Return Flights</h6>
                      <Button 
                        variant="outline-primary" 
                        size="sm" 
                        onClick={() => {
                          const newSegment = {
                            id: Date.now(),
                            type: "return",
                            departureLocation: "",
                            arrivalLocation: "",
                            departureDate: "",
                            departureTime: "",
                            arrivalDate: "",
                            arrivalTime: "",
                            airline: "",
                            flightNumber: "",
                            frequentFlyerNumber: "",
                            class: "economy",
                            isDomestic: true,
                            notes: ""
                          };
                          setFormData(prev => ({
                            ...prev,
                            returnSegments: [...prev.returnSegments, newSegment]
                          }));
                        }}
                      >
                        <i className="bi bi-plus-circle me-1"></i>Add Segment
                      </Button>
                    </div>
                    
                    {formData.returnSegments.map((segment, index) => (
                      <div key={segment.id} className="mb-3 p-3 border rounded bg-white">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <strong>Return Segment {index + 1}</strong>
                          {formData.returnSegments.length > 1 && (
                            <Button 
                              variant="outline-danger" 
                              size="sm" 
                              onClick={() => {
                                setFormData(prev => ({
                                  ...prev,
                                  returnSegments: prev.returnSegments.filter(s => s.id !== segment.id)
                                }));
                              }}
                            >
                              <i className="bi bi-trash"></i>
                            </Button>
                          )}
                        </div>
                        
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-2">
                              <Form.Label>Departure Location</Form.Label>
                              <Form.Control
                                type="text"
                                value={segment.departureLocation}
                                onChange={(e) => {
                                  const newSegments = [...formData.returnSegments];
                                  newSegments[index].departureLocation = e.target.value;
                                  setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                                }}
                                placeholder="e.g., Cape Town"
                              />
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-2">
                              <Form.Label>Arrival Location</Form.Label>
                              <Form.Control
                                type="text"
                                value={segment.arrivalLocation}
                                onChange={(e) => {
                                  const newSegments = [...formData.returnSegments];
                                  newSegments[index].arrivalLocation = e.target.value;
                                  setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                                }}
                                placeholder="e.g., Johannesburg"
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                        
                        <Row>
                          <Col md={3}>
                            <Form.Group className="mb-2">
                              <Form.Label>Departure Date</Form.Label>
                              <Form.Control
                                type="date"
                                value={segment.departureDate}
                                onChange={(e) => {
                                  const newSegments = [...formData.returnSegments];
                                  newSegments[index].departureDate = e.target.value;
                                  setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                                }}
                              />
                            </Form.Group>
                          </Col>
                          <Col md={3}>
                            <Form.Group className="mb-2">
                              <Form.Label>Departure Time</Form.Label>
                              <Form.Control
                                type="time"
                                value={segment.departureTime}
                                onChange={(e) => {
                                  const newSegments = [...formData.returnSegments];
                                  newSegments[index].departureTime = e.target.value;
                                  setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                                }}
                              />
                            </Form.Group>
                          </Col>
                          <Col md={3}>
                            <Form.Group className="mb-2">
                              <Form.Label>Arrival Date</Form.Label>
                              <Form.Control
                                type="date"
                                value={segment.arrivalDate}
                                onChange={(e) => {
                                  const newSegments = [...formData.returnSegments];
                                  newSegments[index].arrivalDate = e.target.value;
                                  setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                                }}
                              />
                            </Form.Group>
                          </Col>
                          <Col md={3}>
                            <Form.Group className="mb-2">
                              <Form.Label>Arrival Time</Form.Label>
                              <Form.Control
                                type="time"
                                value={segment.arrivalTime}
                                onChange={(e) => {
                                  const newSegments = [...formData.returnSegments];
                                  newSegments[index].arrivalTime = e.target.value;
                                  setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                                }}
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                        
                        <Row>
                          <Col md={4}>
                            <Form.Group className="mb-2">
                              <Form.Label>Airline</Form.Label>
                              <Form.Control
                                type="text"
                                value={segment.airline}
                                onChange={(e) => {
                                  const newSegments = [...formData.returnSegments];
                                  newSegments[index].airline = e.target.value;
                                  setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                                }}
                                placeholder="e.g., South African Airways"
                              />
                            </Form.Group>
                          </Col>
                          <Col md={4}>
                            <Form.Group className="mb-2">
                              <Form.Label>Flight Number</Form.Label>
                              <Form.Control
                                type="text"
                                value={segment.flightNumber}
                                onChange={(e) => {
                                  const newSegments = [...formData.returnSegments];
                                  newSegments[index].flightNumber = e.target.value;
                                  setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                                }}
                                placeholder="e.g., SA123"
                              />
                            </Form.Group>
                          </Col>
                          <Col md={4}>
                            <Form.Group className="mb-2">
                              <Form.Label>Class</Form.Label>
                              <Form.Select
                                value={segment.class}
                                onChange={(e) => {
                                  const newSegments = [...formData.returnSegments];
                                  newSegments[index].class = e.target.value;
                                  setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                                }}
                              >
                                <option value="economy">Economy</option>
                                <option value="premium">Premium Economy</option>
                                <option value="business">Business</option>
                                <option value="first">First Class</option>
                              </Form.Select>
                            </Form.Group>
                          </Col>
                        </Row>
                        
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-2">
                              <Form.Label>Frequent Flyer Number</Form.Label>
                              <Form.Control
                                type="text"
                                value={segment.frequentFlyerNumber}
                                onChange={(e) => {
                                  const newSegments = [...formData.returnSegments];
                                  newSegments[index].frequentFlyerNumber = e.target.value;
                                  setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                                }}
                                placeholder="e.g., AA123456789"
                              />
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-2">
                              <Form.Label className="d-block">Flight Type</Form.Label>
                              <Form.Check
                                inline
                                type="radio"
                                label="Domestic"
                                name={`return-domestic-${segment.id}`}
                                checked={segment.isDomestic}
                                onChange={() => {
                                  const newSegments = [...formData.returnSegments];
                                  newSegments[index].isDomestic = true;
                                  setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                                }}
                              />
                              <Form.Check
                                inline
                                type="radio"
                                label="International"
                                name={`return-domestic-${segment.id}`}
                                checked={!segment.isDomestic}
                                onChange={() => {
                                  const newSegments = [...formData.returnSegments];
                                  newSegments[index].isDomestic = false;
                                  setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                                }}
                              />
                            </Form.Group>
                          </Col>
                        </Row>
                        
                        <Form.Group className="mb-2">
                          <Form.Label>Notes</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={2}
                            value={segment.notes}
                            onChange={(e) => {
                              const newSegments = [...formData.returnSegments];
                              newSegments[index].notes = e.target.value;
                              setFormData(prev => ({ ...prev, returnSegments: newSegments }));
                            }}
                            placeholder="Any special notes for this segment"
                          />
                        </Form.Group>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <Form.Group className="mb-3">
              <Form.Label>Project</Form.Label>
              <Form.Select
                name="projectId"
                value={formData.projectId}
                onChange={handleInputChange}
                disabled={loadingProjects}
              >
                <option value="">Select a project...</option>
                {projects.map(project => (
                  <option key={project.id} value={project.id}>
                    {project.name} ({project.project_type})
                  </option>
                ))}
              </Form.Select>
              {loadingProjects && (
                <div className="text-muted small mt-1">
                  <Spinner animation="border" size="sm" className="me-2" />
                  Loading projects...
                </div>
              )}
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Special Requirements</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="specialRequirements"
                value={formData.specialRequirements}
                onChange={handleInputChange}
                placeholder="Any special requirements for this trip (security, accessibility, etc.)"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowBookingModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="outline-primary" 
            onClick={() => {
              setShowBookingModal(false);
              setShowTemplateModal(true);
            }}
          >
            Save as Template
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSubmit}
            style={{ 
              background: '#ffa500',
              color: '#000000',
              border: '1px solid #ffa500'
            }}
          >
            Submit Request
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Details Modal */}
      <Modal
        show={showDetailsModal}
        onHide={() => setShowDetailsModal(false)}
        size="lg"
      >
        <Modal.Header style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)', position: 'relative' }}>
          <Modal.Title style={{ color: '#000000' }}>
            <i className="bi bi-info-circle me-2"></i>
            Travel Request Details
          </Modal.Title>
          <button
            onClick={() => setShowDetailsModal(false)}
            style={{
              position: 'absolute',
              right: '15px',
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'white',
              border: '2px solid #ffa500',
              borderRadius: '6px',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              color: '#ffa500',
              fontSize: '16px'
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = '#fff8f2';
              e.target.style.color = '#ffb733';
              e.target.style.borderColor = '#ffb733';
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = 'white';
              e.target.style.color = '#ffa500';
              e.target.style.borderColor = '#ffa500';
            }}
            aria-label="Close modal"
          >
            <i className="bi bi-x-circle"></i>
          </button>
        </Modal.Header>
        <Modal.Body style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
          {selectedRequest && (
            <div>
              <Row>
                <Col md={6}>
                  <h6>Purpose</h6>
                  <p>{selectedRequest.purpose}</p>
                  
                  <h6>Destination</h6>
                  <p>{selectedRequest.destination}</p>
                  
                  <h6>Dates</h6>
                  <p>{selectedRequest.startDate} to {selectedRequest.endDate}</p>
                  
                  <h6>Transport Mode</h6>
                  <p>{selectedRequest.transportMode}</p>
                  
                  <h6>Citizenship</h6>
                  <p>{selectedRequest.citizenship || "Not specified"}</p>
                  
                  <h6>Security Clearance</h6>
                  <p>{selectedRequest.securityClearance || "Not specified"}</p>
                  
                  <h6>Frequent Traveler</h6>
                  <p>{selectedRequest.frequentTraveler ? "Yes" : "No"}</p>
                </Col>
                <Col md={6}>
                  <h6>Status</h6>
                  <Badge
                    bg={
                      selectedRequest.status === "approved" ? "success" :
                      selectedRequest.status === "pending" ? "warning" :
                      "danger"
                    }
                  >
                    {selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}
                  </Badge>
                  
                  <h6 className="mt-3">Travelers</h6>
                  <p>{selectedRequest.travelers.join(", ")}</p>
                  
                  <h6>Accommodation</h6>
                  <p>{selectedRequest.accommodation || "Not specified"}</p>
                  
                  <h6>Frequent Flyer Numbers</h6>
                  <p>{selectedRequest.frequentFlyerNumbers && selectedRequest.frequentFlyerNumbers.length > 0
                    ? selectedRequest.frequentFlyerNumbers.join(", ")
                    : "Not specified"}</p>
                  
                  <h6>Routing Configuration</h6>
                  <div className="mb-3">
                    {selectedRequest.routePreferences && Array.isArray(selectedRequest.routePreferences) ? 
                      selectedRequest.routePreferences.map(pref => {
                        const route = [...airports, ...helipads, ...groundRoutes]
                          .find(r => r.id === pref);
                        const hazard = hazardAlerts.find(h => h.id === pref);
                        const equipment = equipmentFilters.find(e => e.id === pref);
                        
                        return (
                          <div key={pref} className="mb-2 p-2 border rounded">
                            {route && (
                              <div>
                                <strong>{route.name}</strong> ({route.code || route.type})
                                {route.hazards?.length > 0 && (
                                  <span className="ms-2 text-danger">
                                    <i className="bi bi-exclamation-triangle"></i>
                                    Hazards: {route.hazards.join(', ')}
                                  </span>
                                )}
                              </div>
                            )}
                            {hazard && (
                              <div className="text-warning">
                                <i className="bi bi-exclamation-octagon"></i>
                                {hazard.message}
                              </div>
                            )}
                            {equipment && (
                              <div className="text-info">
                                <i className="bi bi-gear"></i>
                                Required: {equipment.name}
                              </div>
                            )}
                          </div>
                        );
                      }) : (
                        <p className="text-muted">No routing preferences specified</p>
                      )
                    }
                  </div>

                  <h6>Transport Details</h6>
                  <p>
                    {selectedRequest.transportMode === "domestic" && selectedRequest.domesticTransport
                      ? `Domestic: ${selectedRequest.domesticTransport}`
                      : selectedRequest.transportMode === "international" && selectedRequest.internationalTransport
                      ? `International: ${selectedRequest.internationalTransport}`
                      : selectedRequest.transportMode === "project-specific" && selectedRequest.projectTransport
                      ? `Project: ${selectedRequest.projectTransport}`
                      : "Not specified"}
                  </p>
                  
                  {selectedRequest.transportMode === "international" && (
                    <>
                      <h6>Visa Required</h6>
                      <p>{selectedRequest.visaRequired ? "Yes" : "No"}</p>
                      <h6>Visa Check Completed</h6>
                      <p>{selectedRequest.visaCheckCompleted ? "Yes" : "No"}</p>
                    </>
                  )}
                  
                  {/* Flight Segments Section */}
                  <h6>Flight Itinerary</h6>
                  <div className="mb-3">
                    {selectedRequest.flightSegments && selectedRequest.flightSegments.length > 0 ? (
                      <>
                        <h6 className="mt-2">Outbound Flights</h6>
                        {selectedRequest.flightSegments.map((segment, index) => (
                          <div key={segment.id} className="mb-2 p-2 border rounded">
                            <strong>Segment {index + 1}</strong>
                            <div className="d-flex flex-wrap">
                              <div className="me-3">
                                <small className="text-muted">From:</small>
                                <div>{segment.departureLocation || "Not specified"}</div>
                                <div>{segment.departureDate} {segment.departureTime}</div>
                              </div>
                              <div className="me-3">
                                <small className="text-muted">To:</small>
                                <div>{segment.arrivalLocation || "Not specified"}</div>
                                <div>{segment.arrivalDate} {segment.arrivalTime}</div>
                              </div>
                              <div className="me-3">
                                <small className="text-muted">Airline:</small>
                                <div>{segment.airline || "Not specified"}</div>
                                <div>Flight: {segment.flightNumber || "N/A"}</div>
                              </div>
                              <div>
                                <small className="text-muted">Class:</small>
                                <div>{segment.class || "Not specified"}</div>
                                <div>{segment.isDomestic ? "Domestic" : "International"}</div>
                              </div>
                            </div>
                            {segment.notes && (
                              <div className="mt-1">
                                <small className="text-muted">Notes:</small>
                                <div>{segment.notes}</div>
                              </div>
                            )}
                          </div>
                        ))}
                        
                        {selectedRequest.hasReturnLeg && selectedRequest.returnSegments && selectedRequest.returnSegments.length > 0 && (
                          <>
                            <h6 className="mt-3">Return Flights</h6>
                            {selectedRequest.returnSegments.map((segment, index) => (
                              <div key={segment.id} className="mb-2 p-2 border rounded">
                                <strong>Segment {index + 1}</strong>
                                <div className="d-flex flex-wrap">
                                  <div className="me-3">
                                    <small className="text-muted">From:</small>
                                    <div>{segment.departureLocation || "Not specified"}</div>
                                    <div>{segment.departureDate} {segment.departureTime}</div>
                                  </div>
                                  <div className="me-3">
                                    <small className="text-muted">To:</small>
                                    <div>{segment.arrivalLocation || "Not specified"}</div>
                                    <div>{segment.arrivalDate} {segment.arrivalTime}</div>
                                  </div>
                                  <div className="me-3">
                                    <small className="text-muted">Airline:</small>
                                    <div>{segment.airline || "Not specified"}</div>
                                    <div>Flight: {segment.flightNumber || "N/A"}</div>
                                  </div>
                                  <div>
                                    <small className="text-muted">Class:</small>
                                    <div>{segment.class || "Not specified"}</div>
                                    <div>{segment.isDomestic ? "Domestic" : "International"}</div>
                                  </div>
                                </div>
                                {segment.notes && (
                                  <div className="mt-1">
                                    <small className="text-muted">Notes:</small>
                                    <div>{segment.notes}</div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </>
                        )}
                      </>
                    ) : (
                      <p className="text-muted">No flight segments specified</p>
                    )}
                  </div>
                  
                  <h6>Submitted</h6>
                  <p>{selectedRequest.submittedDate}</p>
                  
                  {selectedRequest.approvedDate && (
                    <>
                      <h6>Approved</h6>
                      <p>{selectedRequest.approvedDate}</p>
                    </>
                  )}
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
          <Button 
            variant="primary" 
            onClick={() => {
              handleEditRequest(selectedRequest);
              setShowDetailsModal(false);
            }}
            style={{ 
              background: '#ffa500',
              color: '#000000',
              border: '1px solid #ffa500'
            }}
          >
            Edit Request
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Template Modal */}
      <Modal
        show={showTemplateModal}
        onHide={() => setShowTemplateModal(false)}
        size="lg"
      >
        <Modal.Header style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)', position: 'relative' }}>
          <Modal.Title style={{ color: '#000000' }}>
            <i className="bi bi-collection me-2"></i>
            Manage Templates
          </Modal.Title>
          <button
            onClick={() => setShowTemplateModal(false)}
            style={{
              position: 'absolute',
              right: '15px',
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'white',
              border: '2px solid #ffa500',
              borderRadius: '6px',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              color: '#ffa500',
              fontSize: '16px'
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = '#fff8f2';
              e.target.style.color = '#ffb733';
              e.target.style.borderColor = '#ffb733';
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = 'white';
              e.target.style.color = '#ffa500';
              e.target.style.borderColor = '#ffa500';
            }}
            aria-label="Close modal"
          >
            <i className="bi bi-x-circle"></i>
          </button>
        </Modal.Header>
        <Modal.Body style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
          <div className="mb-4">
            <h5>Save Current Form as Template</h5>
            <Form.Group className="mb-3">
              <Form.Label style={{ color: '#000000' }}>Template Name</Form.Label>
              <Form.Control
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="Enter template name"            required
                style={{ color: '#000000' }}
              />
            </Form.Group>
            <Button 
              variant="primary" 
              onClick={saveTemplate}
              style={{ 
                background: '#ffa500',
                color: '#000000',
                border: '1px solid #ffa500'
              }}
            >
              Save Current Form as Template
            </Button>
          </div>
          
          <hr />
          
          <div>
            <h5>Available Templates</h5>
            {templates.length === 0 ? (
              <p className="text-muted">No templates found. Save a form as a template to get started.</p>
            ) : (
              <div className="templates-list" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {templates.map((template, index) => (
                    <div 
                      key={template.id || index} 
                      className="template-item mb-3 p-3 border rounded"
                      style={{ 
                        background: 'rgba(255, 255, 255, 0.9)',
                        border: '1px solid rgba(255, 165, 0, 0.3)',
                        color: '#000000'
                      }}
                  >
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <h6 className="mb-1" style={{ color: '#000000' }}>{template.name}</h6>
                        <p className="mb-1" style={{ fontSize: '14px', color: '#666' }}>
                          <strong>Purpose:</strong> {template.purpose || 'Not specified'}<br />
                          <strong>Destination:</strong> {template.destination || 'Not specified'}<br />
                          <strong>Transport:</strong> {template.transport_mode || 'Not specified'}
                        </p>
                        <small className="text-muted">
                          Created: {template.created_at ? new Date(template.created_at).toLocaleDateString() : 'Unknown'}
                        </small>
                      </div>
                      <div className="d-flex gap-2">
                        <Button 
                          variant="primary" 
                          size="sm" 
                          onClick={() => {
                            loadTemplate(template);
                            setShowTemplateModal(false);
                          }}
                          style={{ 
                            background: '#ffa500',
                            color: '#000000',
                            border: '1px solid #ffa500',
                            padding: '6px 12px',
                            fontSize: '12px'
                          }}
                        >
                          Load
                        </Button>
                        <Button 
                          variant="danger" 
                          size="sm" 
                          onClick={async () => {
                            try {
                              const supabase = await getSupabase();
                              const { error } = await supabase
                                .from('travel_templates')
                                .delete()
                                .eq('id', template.id);
                              
                              if (error) throw error;
                              
                              setTemplates(prev => prev.filter(t => t.id !== template.id));
                              showToast("Template deleted successfully!", "success");
                            } catch (error) {
                              showToast("Failed to delete template: " + error.message, "error");
                            }
                          }}
                          style={{ 
                            background: '#ffcccb',
                            border: '1px solid #ff6b6b',
                            color: '#000000',
                            padding: '6px 12px',
                            fontSize: '12px'
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
          <Button 
            variant="secondary" 
            onClick={() => setShowTemplateModal(false)}
            style={{ 
              background: 'rgba(255, 255, 255, 0.9)',
              border: '1px solid #ffa500',
              color: '#000000'
            }}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Flight Booking Modal */}
      <Modal
        show={showFlightBookingModal}
        onHide={() => {
          setShowFlightBookingModal(false);
          // Reset form data when closing
          setFormData({
            purpose: "",
            travelers: [],
            accommodation: "",
            specialRequirements: "",
            citizenship: "",
            securityClearance: "",
            frequentTraveler: false,
            frequentFlyerNumbers: [],
            projectSite: "",
            projectId: "",
            visaRequired: false,
            visaCheckCompleted: false,
            healthCheckRequired: false,
            healthCheckPassed: false,
            routePreferences: [],
            flightSegments: [
              {
                id: 1,
                type: "outbound",
                departureLocation: "",
                arrivalLocation: "",
                departureDate: "",
                departureTime: "",
                arrivalDate: "",
                arrivalTime: "",
                airline: "",
                flightNumber: "",
                frequentFlyerNumber: "",
                class: "economy",
                isDomestic: true,
                notes: ""
              }
            ],
            tripEndDate: "",
            hasReturnLeg: false,
            returnSegments: [
              {
                id: 1,
                type: "return",
                departureLocation: "",
                arrivalLocation: "",
                departureDate: "",
                departureTime: "",
                arrivalDate: "",
                arrivalTime: "",
                airline: "",
                flightNumber: "",
                frequentFlyerNumber: "",
                class: "economy",
                isDomestic: true,
                notes: ""
              }
            ]
          });
        }}
        size="xl"
        className="flight-booking-modal"
      >
        <Modal.Header style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)', position: 'relative' }}>
          <Modal.Title style={{ color: '#000000' }}>
            <i className="bi bi-airplane me-2"></i>
            Flight Booking - {formData.purpose}
          </Modal.Title>
          <button
            onClick={() => {
              setShowFlightBookingModal(false);
              // Reset form data when closing
              setFormData({
                purpose: "",
                travelers: [],
                accommodation: "",
                specialRequirements: "",
                citizenship: "",
                securityClearance: "",
                frequentTraveler: false,
                frequentFlyerNumbers: [],
                projectSite: "",
                projectId: "",
                visaRequired: false,
                visaCheckCompleted: false,
                healthCheckRequired: false,
                healthCheckPassed: false,
                routePreferences: [],
                flightSegments: [
                  {
                    id: 1,
                    type: "outbound",
                    departureLocation: "",
                    arrivalLocation: "",
                    departureDate: "",
                    departureTime: "",
                    arrivalDate: "",
                    arrivalTime: "",
                    airline: "",
                    flightNumber: "",
                    frequentFlyerNumber: "",
                    class: "economy",
                    isDomestic: true,
                    notes: ""
                  }
                ],
                tripEndDate: "",
                hasReturnLeg: false,
                returnSegments: [
                  {
                    id: 1,
                    type: "return",
                    departureLocation: "",
                    arrivalLocation: "",
                    departureDate: "",
                    departureTime: "",
                    arrivalDate: "",
                    arrivalTime: "",
                    airline: "",
                    flightNumber: "",
                    frequentFlyerNumber: "",
                    class: "economy",
                    isDomestic: true,
                    notes: ""
                  }
                ]
              });
            }}
            style={{
              position: 'absolute',
              right: '15px',
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'white',
              border: '2px solid #ffa500',
              borderRadius: '6px',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              color: '#ffa500',
              fontSize: '16px'
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = '#fff8f2';
              e.target.style.color = '#ffb733';
              e.target.style.borderColor = '#ffb733';
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = 'white';
              e.target.style.color = '#ffa500';
              e.target.style.borderColor = '#ffa500';
            }}
            aria-label="Close modal"
          >
            <i className="bi bi-x-circle"></i>
          </button>
        </Modal.Header>
        <Modal.Body style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
          <div className="mb-4">
            <h5>Travel Request Summary</h5>
            <div className="p-3 border rounded" style={{ background: 'rgba(248, 249, 250, 0.8)' }}>
              <Row>
                <Col md={4}>
                  <strong>Purpose:</strong> {formData.purpose}
                </Col>
                <Col md={4}>
                  <strong>Destination:</strong> {formData.destination}
                </Col>
                <Col md={4}>
                  <strong>Travelers:</strong> {formData.travelers?.join(", ") || "None specified"}
                </Col>
              </Row>
              <Row className="mt-2">
                <Col md={6}>
                  <strong>Transport Mode:</strong> {formData.transportMode}
                </Col>
                <Col md={6}>
                  <strong>Dates:</strong> {formData.startDate} to {formData.endDate}
                </Col>
              </Row>
            </div>
          </div>

          <div className="mb-4">
            <h5>Flight Search & Selection</h5>
            <div className="p-3 border rounded">
              <Alert variant="info">
                <i className="bi bi-info-circle me-2"></i>
                Flight search functionality would integrate with airline APIs and travel booking systems.
                For demonstration purposes, this modal shows the pre-filled information from the travel request.
              </Alert>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Departure Location</Form.Label>
                    <Form.Control
                      type="text"
                      name="departureLocation"
                      value={formData.flightSegments[0]?.departureLocation || ""}
                      onChange={handleInputChange}
                      placeholder="Enter departure location"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Arrival Location</Form.Label>
                    <Form.Control
                      type="text"
                      name="arrivalLocation"
                      value={formData.flightSegments[0]?.arrivalLocation || ""}
                      onChange={handleInputChange}
                      placeholder="Enter arrival location"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Departure Date</Form.Label>
                    <Form.Control
                      type="date"
                      name="departureDate"
                      value={formData.flightSegments[0]?.departureDate || ""}
                      onChange={handleInputChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Return Date</Form.Label>
                    <Form.Control
                      type="date"
                      name="returnDate"
                      value={formData.flightSegments[0]?.returnDate || ""}
                      onChange={handleInputChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Class</Form.Label>
                    <Form.Select
                      name="flightClass"
                      value={formData.flightSegments[0]?.class || "economy"}
                      onChange={handleInputChange}
                    >
                      <option value="economy">Economy</option>
                      <option value="premium">Premium Economy</option>
                      <option value="business">Business</option>
                      <option value="first">First Class</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <div className="mb-3 d-flex gap-3">
                <Form.Group>
                  <Form.Label>Passengers</Form.Label>
                  <Form.Control
                    type="number"
                    name="passengers"
                    value={formData.travelers?.length || 1}
                    onChange={handleInputChange}
                    min="1"
                    max="9"
                  />
                </Form.Group>
                <div className="d-flex align-items-end">
                  <Button
                    variant="primary"
                    size="lg"
                    style={{
                      background: '#ffa500',
                      color: '#000000',
                      border: '1px solid #ffa500'
                    }}
                  >
                    <i className="bi bi-search me-2"></i>Search Flights
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h5>Available Flights</h5>
            <div className="border rounded p-3">
              <Alert variant="secondary">
                <i className="bi bi-clock me-2"></i>
                Flight search results would appear here after connecting to airline APIs.
                This includes pricing, availability, layovers, and booking options.
              </Alert>

              {/* Sample flight results (mock data) */}
              <div className="mb-3 p-3 border rounded" style={{ overflow: 'hidden' }}>
                <Row className="align-items-center">
                  <Col md={3} className="text-truncate">
                    <strong>British Airways</strong>
                    <br /><small>BA 456</small>
                  </Col>
                  <Col md={4} className="text-center">
                    <div style={{ minWidth: '120px' }}>
                      <div><strong>LHR 08:30</strong></div>
                      <small>2h 30m</small>
                      <div><strong>JNB 18:00</strong></div>
                    </div>
                  </Col>
                  <Col md={3}>
                    <Badge bg="success" className="me-2">Available</Badge>
                    <div>$1,250</div>
                    <small>Economy</small>
                  </Col>
                  <Col md={2} className="text-end">
                    <button
                      className="btn btn-sm"
                      style={{
                        backgroundColor: '#ffa500',
                        color: '#000000',
                        border: '1px solid #ffa500',
                        fontSize: '12px',
                        padding: '4px 8px',
                        whiteSpace: 'nowrap',
                        maxWidth: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      Select
                    </button>
                  </Col>
                </Row>
              </div>

              <div className="mb-3 p-3 border rounded" style={{ overflow: 'hidden' }}>
                <Row className="align-items-center">
                  <Col md={3} className="text-truncate">
                    <strong>South African Airways</strong>
                    <br /><small>SA 789</small>
                  </Col>
                  <Col md={4} className="text-center">
                    <div style={{ minWidth: '120px' }}>
                      <div><strong>CPT 10:15</strong></div>
                      <small>1 stop (JNB)</small>
                      <div><strong>JNB 16:45</strong></div>
                    </div>
                  </Col>
                  <Col md={3}>
                    <Badge bg="success" className="me-2">Available</Badge>
                    <div>$950</div>
                    <small>Economy</small>
                  </Col>
                  <Col md={2} className="text-end">
                    <button
                      className="btn btn-sm"
                      style={{
                        backgroundColor: '#ffa500',
                        color: '#000000',
                        border: '1px solid #ffa500',
                        fontSize: '12px',
                        padding: '4px 8px',
                        whiteSpace: 'nowrap',
                        maxWidth: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      Select
                    </button>
                  </Col>
                </Row>
              </div>
            </div>
          </div>

          {/* Flight booking form integration */}
          <div className="mb-4">
            <h5>Booking Confirmation</h5>
            <div className="p-3 border rounded">
              <Form.Group className="mb-3">
                <Form.Label>Selected Flight</Form.Label>
                <Form.Control
                  type="text"
                  name="selectedFlight"
                  value={formData.selectedFlight || ""}
                  onChange={handleInputChange}
                  placeholder="Flight selection will be populated here"
                  readOnly
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Booking Notes</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="bookingNotes"
                  value={formData.bookingNotes || ""}
                  onChange={handleInputChange}
                  placeholder="Any special booking requirements or notes"
                />
              </Form.Group>

              <Form.Check
                type="checkbox"
                label="I confirm that all travel details are accurate and I accept the terms and conditions"
                name="bookingConfirmation"
                checked={formData.bookingConfirmation || false}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  bookingConfirmation: e.target.checked
                }))}
                className="mb-3"
              />
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => {
              setShowFlightBookingModal(false);
              // Reset form when closing
              setFormData({
                purpose: "",
                travelers: [],
                accommodation: "",
                specialRequirements: "",
                citizenship: "",
                securityClearance: "",
                frequentTraveler: false,
                frequentFlyerNumbers: [],
                projectSite: "",
                projectId: "",
                visaRequired: false,
                visaCheckCompleted: false,
                healthCheckRequired: false,
                healthCheckPassed: false,
                routePreferences: [],
                flightSegments: [
                  {
                    id: 1,
                    type: "outbound",
                    departureLocation: "",
                    arrivalLocation: "",
                    departureDate: "",
                    departureTime: "",
                    arrivalDate: "",
                    arrivalTime: "",
                    airline: "",
                    flightNumber: "",
                    frequentFlyerNumber: "",
                    class: "economy",
                    isDomestic: true,
                    notes: ""
                  }
                ],
                tripEndDate: "",
                hasReturnLeg: false,
                returnSegments: [
                  {
                    id: 1,
                    type: "return",
                    departureLocation: "",
                    arrivalLocation: "",
                    departureDate: "",
                    departureTime: "",
                    arrivalDate: "",
                    arrivalTime: "",
                    airline: "",
                    flightNumber: "",
                    frequentFlyerNumber: "",
                    class: "economy",
                    isDomestic: true,
                    notes: ""
                  }
                ]
              });
            }}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              if (formData.bookingConfirmation) {
                showToast("Flight booking request submitted! Integration with airline systems would complete the booking.", "success");
                setShowFlightBookingModal(false);
              } else {
                showToast("Please confirm the booking details", "warning");
              }
            }}
            style={{
              background: '#ffa500',
              color: '#000000',
              border: '1px solid #ffa500'
            }}
            disabled={!formData.bookingConfirmation}
          >
            <i className="bi bi-airplane me-2"></i>Book Flight
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default TravelArrangementsPage;
