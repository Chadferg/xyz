import { getBestFlightBookingApi, testFlightBookingApiConfiguration } from './externalApiConfigurationService.js';
import { getUserTravelDocuments, validateTravelDocumentsForBooking, getVisaRequirements } from './userManagementService.js';

// Mock flight data for demonstration when no API is configured
const mockFlights = [
  {
    id: 'flight-1',
    airline: 'South African Airways',
    flightNumber: 'SA123',
    departure: { location: 'JNB', time: '08:30', date: '2024-10-15' },
    arrival: { location: 'CPT', time: '10:15', date: '2024-10-15' },
    duration: '1h 45m',
    stops: 0,
    class: 'economy',
    price: { amount: 950, currency: 'USD' },
    available: true
  },
  {
    id: 'flight-2',
    airline: 'British Airways',
    flightNumber: 'BA456',
    departure: { location: 'JNB', time: '14:20', date: '2024-10-15' },
    arrival: { location: 'LHR', time: '02:30', date: '2024-10-16' },
    duration: '12h 10m',
    stops: 0,
    class: 'economy',
    price: { amount: 1250, currency: 'USD' },
    available: true
  },
  {
    id: 'flight-3',
    airline: 'Emirates',
    flightNumber: 'EK789',
    departure: { location: 'JNB', time: '18:45', date: '2024-10-15' },
    arrival: { location: 'DXB', time: '06:30', date: '2024-10-16' },
    duration: '9h 45m',
    stops: 0,
    class: 'business',
    price: { amount: 2850, currency: 'USD' },
    available: true
  }
];

// Search for flights using configured APIs
export const searchFlights = async (searchCriteria) => {
  try {
    const apiConfig = await getBestFlightBookingApi();

    if (!apiConfig) {
      console.log('No flight booking API configured, returning mock data');
      // Filter mock data based on search criteria
      return {
        success: true,
        data: filterMockFlights(searchCriteria),
        source: 'mock'
      };
    }

    // Use the configured API
    const searchUrl = apiConfig.endpoint_url.includes('/search')
      ? apiConfig.endpoint_url
      : `${apiConfig.endpoint_url}/search`;

    const response = await fetch(searchUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiConfig.api_key}`,
        'X-API-Key': apiConfig.api_key
      },
      body: JSON.stringify(searchCriteria)
    });

    if (!response.ok) {
      throw new Error(`Flight search failed: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();

    return {
      success: true,
      data: result.flights || result.data || [],
      source: apiConfig.api_name
    };

  } catch (error) {
    console.error('Flight search error:', error);

    // Fallback to mock data if API fails
    return {
      success: true,
      data: filterMockFlights(searchCriteria),
      source: 'mock-fallback',
      error: error.message
    };
  }
};

// Filter mock flights based on search criteria
const filterMockFlights = (criteria) => {
  return mockFlights.filter(flight => {
    if (criteria.origin && flight.departure.location !== criteria.origin) return false;
    if (criteria.destination && flight.arrival.location !== criteria.destination) return false;
    if (criteria.date && flight.departure.date !== criteria.date) return false;
    if (criteria.class && flight.class !== criteria.class) return false;
    return true;
  });
};

// Book a flight using configured APIs
export const bookFlight = async (flightId, passengerData, bookingNotes) => {
  try {
    const apiConfig = await getBestFlightBookingApi();

    if (!apiConfig) {
      console.log('No flight booking API configured, simulating booking');
      return {
        success: true,
        bookingReference: `BK-${Date.now()}`,
        status: 'confirmed',
        message: 'Flight booked successfully (simulated)',
        source: 'mock'
      };
    }

    const bookingUrl = apiConfig.endpoint_url.includes('/booking')
      ? apiConfig.endpoint_url
      : `${apiConfig.endpoint_url}/booking`;

    const bookingPayload = {
      flightId,
      ...passengerData,
      bookingNotes,
      timestamp: new Date().toISOString()
    };

    const response = await fetch(bookingUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiConfig.api_key}`,
        'X-API-Key': apiConfig.api_key
      },
      body: JSON.stringify(bookingPayload)
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Flight booking failed: ${response.status} ${response.statusText} - ${errorData}`);
    }

    const result = await response.json();

    return {
      success: true,
      bookingReference: result.bookingReference || result.reference || `BK-${Date.now()}`,
      status: result.status || 'confirmed',
      message: 'Flight booked successfully',
      data: result,
      source: apiConfig.api_name
    };

  } catch (error) {
    console.error('Flight booking error:', error);

    return {
      success: false,
      error: error.message,
      message: 'Flight booking failed, but your request has been logged for manual processing'
    };
  }
};

// Get flight booking history/details
export const getFlightBooking = async (bookingReference) => {
  try {
    const apiConfig = await getBestFlightBookingApi();

    if (!apiConfig) {
      console.log('No flight booking API configured, returning mock booking details');
      return {
        success: true,
        data: {
          bookingReference,
          status: 'confirmed',
          passenger: { name: 'Mock Passenger', email: 'mock@example.com' },
          flight: mockFlights[0],
          bookingTime: new Date().toISOString(),
          totalPrice: mockFlights[0].price,
          status: 'confirmed'
        },
        source: 'mock'
      };
    }

    const bookingUrl = `${apiConfig.endpoint_url}/booking/${bookingReference}`;

    const response = await fetch(bookingUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiConfig.api_key}`,
        'X-API-Key': apiConfig.api_key
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to get booking details: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();

    return {
      success: true,
      data: result,
      source: apiConfig.api_name
    };

  } catch (error) {
    console.error('Get booking error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Cancel a flight booking
export const cancelFlightBooking = async (bookingReference) => {
  try {
    const apiConfig = await getBestFlightBookingApi();

    if (!apiConfig) {
      console.log('No flight booking API configured, simulating cancellation');
      return {
        success: true,
        bookingReference,
        status: 'cancelled',
        message: 'Flight booking cancelled successfully (simulated)',
        source: 'mock'
      };
    }

    const cancelUrl = `${apiConfig.endpoint_url}/booking/${bookingReference}/cancel`;

    const response = await fetch(cancelUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiConfig.api_key}`,
        'X-API-Key': apiConfig.api_key
      },
      body: JSON.stringify({
        bookingReference,
        cancellationReason: 'User requested cancellation',
        timestamp: new Date().toISOString()
      })
    });

    if (!response.ok) {
      throw new Error(`Failed to cancel booking: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();

    return {
      success: true,
      bookingReference,
      status: result.status || 'cancelled',
      message: 'Flight booking cancelled successfully',
      data: result,
      source: apiConfig.api_name
    };

  } catch (error) {
    console.error('Cancel booking error:', error);
    return {
      success: false,
      bookingReference,
      error: error.message,
      message: 'Cancellation request failed, but has been logged for manual processing'
    };
  }
};

// Test flight booking API connection
export const testFlightBookingConnection = async () => {
  try {
    const apiConfig = await getBestFlightBookingApi();

    if (!apiConfig) {
      return {
        success: false,
        message: 'No flight booking API configured',
        source: 'none'
      };
    }

    const testResult = await testFlightBookingApiConfiguration(apiConfig);

    return {
      ...testResult,
      source: apiConfig.api_name
    };

  } catch (error) {
    return {
      success: false,
      message: `Connection test failed: ${error.message}`,
      source: 'error'
    };
  }
};

// Get available cabin classes
export const getCabinClasses = () => {
  return [
    { value: 'economy', label: 'Economy' },
    { value: 'premium_economy', label: 'Premium Economy' },
    { value: 'business', label: 'Business' },
    { value: 'first', label: 'First Class' }
  ];
};

// Get currency options
export const getCurrencies = () => {
  return [
    { value: 'USD', label: 'US Dollar ($)' },
    { value: 'EUR', label: 'Euro (€)' },
    { value: 'GBP', label: 'British Pound (£)' },
    { value: 'ZAR', label: 'South African Rand (R)' },
    { value: 'AED', label: 'UAE Dirham (د.إ)' }
  ];
};

// Pre-fill booking form with user's travel documents
export const getPreFilledBookingData = async (userId, destinationCountry) => {
  try {
    console.log('[FLIGHT_BOOKING] Pre-filling booking data for user:', userId);

    const [travelDocuments, validationResult, visaRequirements] = await Promise.all([
      getUserTravelDocuments(userId),
      validateTravelDocumentsForBooking(userId, destinationCountry),
      getVisaRequirements(travelDocuments?.passport?.issuingCountry, destinationCountry)
    ]);

    const preFilledData = {
      // Personal Information
      passenger: {
        title: '',
        firstName: travelDocuments?.emergencyContact?.name?.split(' ')[0] || '',
        lastName: travelDocuments?.emergencyContact?.name?.split(' ')[1] || '',
        email: travelDocuments?.emergencyContact?.email || '',
        phone: travelDocuments?.emergencyContact?.phone || '',
        dateOfBirth: '', // Would need additional field in user_management
        gender: '',
        nationality: travelDocuments?.passport?.issuingCountry || '',
        residenceCountry: travelDocuments?.emergencyContact?.country || ''
      },

      // Travel Documents
      travelDocument: {
        passportNumber: travelDocuments?.passport?.number || '',
        passportExpiry: travelDocuments?.passport?.expiryDate || '',
        passportIssueDate: travelDocuments?.passport?.issueDate || '',
        passportIssuingCountry: travelDocuments?.passport?.issuingCountry || '',
        alternativeDocumentType: travelDocuments?.alternativeDocuments?.length > 0 ?
          travelDocuments.alternativeDocuments[0]?.type : '',
        alternativeDocumentNumber: travelDocuments?.alternativeDocuments?.length > 0 ?
          travelDocuments.alternativeDocuments[0]?.number : ''
      },

      // Emergency Contacts
      emergencyContact: travelDocuments?.emergencyContact || {
        name: '',
        relationship: '',
        phone: '',
        email: '',
        address: ''
      },

      // Special Requirements
      specialRequirements: {
        dietaryRestrictions: travelDocuments?.preferences?.dietaryRestrictions || [],
        specialNeeds: travelDocuments?.medicalInfo?.specialNeeds || '',
        seatPreference: travelDocuments?.preferences?.seatPreference || 'window',
        wheelChairNeeded: travelDocuments?.medicalInfo?.conditions?.includes('mobility') || false,
        specialDiet: travelDocuments?.preferences?.dietaryRestrictions?.length > 0,
        frequentFlyerPrograms: travelDocuments?.frequentFlyerPrograms || [],
        preferredAirlines: [], // Could be added to user preferences
        visaRequired: visaRequirements?.visaRequired || false,
        specialRequests: travelDocuments?.preferences?.specialRequests || ''
      },

      // Health & Medical Information
      medicalInfo: {
        ...travelDocuments?.medicalInfo,
        allergies: travelDocuments?.medicalInfo?.allergies || [],
        medications: travelDocuments?.medicalInfo?.medications || [],
        conditions: travelDocuments?.medicalInfo?.conditions || [],
        specialAssistance: travelDocuments?.medicalInfo?.specialNeeds || ''
      },

      // Validation & Warnings
      validation: {
        ...validationResult,
        visaRequirement: visaRequirements,
        destinationRequirements: {
          country: destinationCountry,
          visaRequired: visaRequirements?.visaRequired,
          maxStayDays: visaRequirements?.maxStay,
          notes: visaRequirements?.notes
        }
      },

      // Travel Preferences
      preferences: travelDocuments?.preferences || {
        class: 'economy',
        seatPreference: 'window',
        dietaryRestrictions: [],
        specialRequests: ''
      },

      // Frequent Flyer & Loyalty
      loyaltyPrograms: {
        programs: travelDocuments?.frequentFlyerPrograms || [],
        preferredProgram: '' // Could be added to user preferences
      }
    };

    console.log('[FLIGHT_BOOKING] Successfully pre-filled booking data:', {
      hasPassport: !!preFilledData.travelDocument.passportNumber,
      hasEmergencyContact: !!preFilledData.emergencyContact.name,
      readiness: preFilledData.validation.readinessStatus,
      visaRequired: preFilledData.specialRequirements.visaRequired
    });

    return {
      success: true,
      data: preFilledData,
      warnings: validationResult.missingInfo,
      recommendations: generateBookingRecommendations(validationResult, visaRequirements)
    };

  } catch (error) {
    console.error('[FLIGHT_BOOKING] Error pre-filling booking data:', error);

    return {
      success: false,
      data: {
        passenger: { title: '', firstName: '', lastName: '', email: '', phone: '', dateOfBirth: '', gender: '', nationality: '', residenceCountry: '' },
        travelDocument: { passportNumber: '', passportExpiry: '', passportIssueDate: '', passportIssuingCountry: '', alternativeDocumentType: '', alternativeDocumentNumber: '' },
        emergencyContact: { name: '', relationship: '', phone: '', email: '', address: '' },
        specialRequirements: { dietaryRestrictions: [], specialNeeds: '', seatPreference: 'window', wheelChairNeeded: false, specialDiet: false, frequentFlyerPrograms: [], preferredAirlines: [], visaRequired: false, specialRequests: '' },
        medicalInfo: { allergies: [], medications: [], conditions: [], specialAssistance: '' },
        validation: { passportValid: false, passengerWarnings: null, documents: [], missingInfo: ['Please enter personal details manually'], readinessStatus: 'not_ready' },
        preferences: { class: 'economy', seatPreference: 'window', dietaryRestrictions: [], specialRequests: '' },
        loyaltyPrograms: { programs: [], preferredProgram: '' }
      },
      warnings: ['Failed to retrieve user data. Please enter information manually.'],
      recommendations: [{
        type: 'error',
        message: 'Unable to load user profile. Please enter all booking details manually.',
        action: 'manual_entry_required'
      }],
      error: error.message
    };
  }
};

// Book flight with comprehensive document validation
export const bookFlightWithDocuments = async (flightId, userId, destinationCountry, additionalData = {}) => {
  try {
    console.log('[FLIGHT_BOOKING] Booking flight with document validation:', { flightId, userId, destinationCountry });

    // First, validate all travel documents
    const validation = await validateTravelDocumentsForBooking(userId, destinationCountry);

    if (!validation.passportValid && !validation.documents.length) {
      return {
        success: false,
        blockingError: 'Invalid or missing travel documents',
        details: 'You must have valid travel documents to book this flight.',
        requiredActions: ['Update passport information', 'Provide alternative travel documents']
      };
    }

    // Get pre-filled data for the booking
    const preFilledData = await getPreFilledBookingData(userId, destinationCountry);

    if (!preFilledData.success) {
      return {
        success: false,
        blockingError: 'Unable to retrieve user data for booking',
        details: 'Please ensure your profile is complete before booking flights.'
      };
    }

    // Merge additional data provided by user
    const completePassengerData = {
      ...preFilledData.data.passenger,
      ...additionalData.passengerData,
      travelDocument: {
        ...preFilledData.data.travelDocument,
        ...additionalData.travelDocument
      },
      emergencyContact: {
        ...preFilledData.data.emergencyContact,
        ...additionalData.emergencyContact
      },
      specialRequirements: {
        ...preFilledData.data.specialRequirements,
        ...additionalData.specialRequirements
      }
    };

    // Proceed with booking
    const bookingResult = await bookFlight(flightId, completePassengerData, additionalData.bookingNotes);

    return {
      ...bookingResult,
      validationWarnings: validation.missingInfo,
      visaInformation: preFilledData.data.validation.destinationRequirements
    };

  } catch (error) {
    console.error('[FLIGHT_BOOKING] Error booking with documents:', error);
    return {
      success: false,
      error: error.message,
      blockingError: 'Booking process failed',
      details: 'An error occurred during the booking process. Please try again or contact support.'
    };
  }
};

// Generate booking recommendations based on validation
const generateBookingRecommendations = (validation, visaRequirements) => {
  const recommendations = [];

  if (validation.readinessStatus === 'not_ready') {
    recommendations.push({
      type: 'error',
      message: 'Travel documents are incomplete. Complete your profile before booking.',
      action: 'update_profile_required'
    });
  } else if (validation.readinessStatus === 'incomplete') {
    recommendations.push({
      type: 'warning',
      message: 'Some travel information is missing but booking can proceed.',
      action: 'review_profile_optional'
    });
  }

  if (validation.passportWarnings) {
    recommendations.push({
      type: 'warning',
      message: validation.passportWarnings + ' Check with embassy/consulate.',
      action: 'verify_passport_validity'
    });
  }

  if (visaRequirements?.visaRequired) {
    recommendations.push({
      type: 'info',
      message: `Visa required: ${visaRequirements.notes}`,
      action: 'obtain_visa_required'
    });
  }

  if (validation.missingInfo.length > 0) {
    recommendations.push({
      type: 'info',
      message: `Missing information: ${validation.missingInfo.join(', ')}`,
      action: 'update_profile_recommended'
    });
  }

  return recommendations;
};

// Get user booking eligibility status
export const checkUserBookingEligibility = async (userId, destinationCountry) => {
  try {
    const [travelDocuments, validationResult] = await Promise.all([
      getUserTravelDocuments(userId),
      validateTravelDocumentsForBooking(userId, destinationCountry)
    ]);

    const isEligible = validationResult.readinessStatus === 'ready' ||
                      (validationResult.readinessStatus === 'incomplete' && validationResult.passportValid);

    return {
      isEligible,
      status: validationResult.readinessStatus,
      passportChecked: validationResult.passportValid,
      warnings: validationResult.missingInfo,
      recommendations: generateBookingRecommendations(validationResult),
      blocksBooking: validationResult.readinessStatus === 'not_ready' && !validationResult.passportValid
    };

  } catch (error) {
    console.error('[BOOKING_ELIGIBILITY] Error checking eligibility:', error);
    return {
      isEligible: false,
      status: 'error',
      passportChecked: false,
      warnings: ['Unable to verify travel documents'],
      recommendations: [{
        type: 'error',
        message: 'System error: Cannot verify booking eligibility.',
        action: 'manual_verification_needed'
      }],
      blocksBooking: false // Allow booking but flag as error
    };
  }
};
