import { getSupabase } from '../auth/00175-supabase-client.js';

// Enhanced user management service for travel document retrieval
export const getUserTravelDocuments = async (userId) => {
  try {
    console.log('[USER_TRAVEL_DOCS] Fetching travel documents for user:', userId);
    const supabase = await getSupabase();

    const { data: userData, error } = await supabase
      .from('user_management')
      .select(`
        *,
        passport_number,
        passport_expiry_date,
        passport_issue_date,
        passport_issuing_country,
        alternative_travel_docs,
        emergency_contact,
        medical_info,
        dietary_restrictions,
        special_assistance,
        visa_requirements,
        frequent_flyer_programs
      `)
      .eq('user_id', userId)
      .single();

    if (error) {
      console.error('[USER_TRAVEL_DOCS] Error fetching user data:', error);
      throw error;
    }

    // Format the travel document data for flight booking
    const travelDocuments = {
      // Passport Information
      passport: {
        number: userData.passport_number || '',
        issuingCountry: userData.passport_issuing_country || '',
        expiryDate: userData.passport_expiry_date || '',
        issueDate: userData.passport_issue_date || '',
        isValid: userData.passport_expiry_date ?
          new Date(userData.passport_expiry_date) > new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) : // 1 year validity check
          false
      },

      // Alternative Travel Documents
      alternativeDocuments: Array.isArray(userData.alternative_travel_docs) ?
        userData.alternative_travel_docs.map(doc => ({
          type: doc.type || 'visa',
          number: doc.number || '',
          issuingCountry: doc.issuing_country || '',
          expiryDate: doc.expiry_date || '',
          description: doc.description || ''
        })) : [],

      // Emergency Contact
      emergencyContact: userData.emergency_contact || {
        name: '',
        relationship: '',
        phone: '',
        email: ''
      },

      // Medical Info
      medicalInfo: {
        allergies: userData.medical_info?.allergies || [],
        medications: userData.medical_info?.medications || [],
        conditions: userData.medical_info?.conditions || [],
        specialNeeds: userData.special_assistance || ''
      },

      // Travel Preferences
      preferences: {
        dietaryRestrictions: userData.dietary_restrictions || [],
        seatPreference: userData.user_preferences?.seat_preference || 'window',
        dietaryRequirements: userData.dietary_restrictions || [],
        specialRequests: userData.user_preferences?.special_requests || ''
      },

      // Frequent Flyer Programs
      frequentFlyerPrograms: Array.isArray(userData.frequent_flyer_programs) ?
        userData.frequent_flyer_programs : [],

      // Visa Requirements
      visaRequirements: Array.isArray(userData.visa_requirements) ?
        userData.visa_requirements : []
    };

    console.log('[USER_TRAVEL_DOCS] Retrieved travel documents:', {
      hasPassport: !!travelDocuments.passport.number,
      hasValidPassport: travelDocuments.passport.isValid,
      alternativeDocs: travelDocuments.alternativeDocuments.length,
      success: true
    });

    return travelDocuments;

  } catch (error) {
    console.error('[USER_TRAVEL_DOCS] Error fetching travel documents:', error);
    return {
      passport: {
        number: '',
        issuingCountry: '',
        expiryDate: '',
        issueDate: '',
        isValid: false
      },
      alternativeDocuments: [],
      emergencyContact: { name: '', relationship: '', phone: '', email: '' },
      medicalInfo: { allergies: [], medications: [], conditions: [], specialNeeds: '' },
      preferences: { dietaryRestrictions: [], seatPreference: 'window', dietaryRequirements: [], specialRequests: '' },
      frequentFlyerPrograms: [],
      visaRequirements: [],
      error: error.message
    };
  }
};

// Get passport validity and warnings
export const checkPassportValidity = async (userId, destinationCountry) => {
  try {
    const documents = await getUserTravelDocuments(userId);

    if (!documents.passport.number) {
      return {
        isValid: false,
        warning: 'No passport found. You need a valid passport for international travel.',
        requirements: [],
        actionNeeded: 'Obtain a passport or alternative travel document'
      };
    }

    const expiryDate = new Date(documents.passport.expiryDate);
    const now = new Date();
    const sixMonths = new Date(now);
    sixMonths.setMonth(now.getMonth() + 6);

    const warnings = [];
    let actionNeeded = null;

    // Check if passport expires within 6 months
    if (expiryDate <= sixMonths) {
      warnings.push('Your passport expires within 6 months. Check with your destination\'s entry requirements.');
    }

    // Check if passport is already expired
    if (expiryDate <= now) {
      warnings.push('Your passport has expired.');
      actionNeeded = 'Renew your passport immediately';
    }

    // Check specific destination requirements
    const destinationRequirements = getDestinationRequirements(destinationCountry);
    if (!destinationRequirements.usVisaRequired) {
      warnings.push('Check if your nationality requires a visa for this destination.');
    }

    return {
      isValid: expiryDate > now,
      warning: warnings.length > 0 ? warnings.join(' ') : null,
      requirements: destinationRequirements,
      actionNeeded
    };

  } catch (error) {
    console.error('[PASSPORT_VALIDITY] Error checking passport:', error);
    return {
      isValid: false,
      warning: 'Unable to verify passport validity. Please check manually.',
      requirements: [],
      actionNeeded: 'Verify passport validity manually'
    };
  }
};

// Get destination-specific requirements
const getDestinationRequirements = (destinationCountry) => {
  // Mock destination requirements - in production, this would come from a database
  const requirements = {
    'ZA': { // South Africa
      passportRequired: true,
      usVisaRequired: false,
      validityDays: 30,
      returnTicketRequired: 'recommended',
      currencyRestrictions: null
    },
    'GB': { // United Kingdom
      passportRequired: true,
      usVisaRequired: true,
      validityDays: 3,
      returnTicketRequired: 'recommended',
      currencyRestrictions: null
    },
    'AE': { // UAE
      passportRequired: true,
      usVisaRequired: false,
      validityDays: 180,
      returnTicketRequired: 'required',
      currencyRestrictions: null
    }
  };

  return requirements[destinationCountry] || {
    passportRequired: true,
    usVisaRequired: false,
    validityDays: 30,
    returnTicketRequired: 'recommended',
    currencyRestrictions: null
  };
};

// Update user travel documents
export const updateUserTravelDocuments = async (userId, documents) => {
  try {
    console.log('[USER_TRAVEL_DOCS] Updating travel documents for user:', userId);
    const supabase = await getSupabase();

    const updateData = {
      passport_number: documents.passport?.number,
      passport_expiry_date: documents.passport?.expiryDate,
      passport_issue_date: documents.passport?.issueDate,
      passport_issuing_country: documents.passport?.issuingCountry,
      alternative_travel_docs: documents.alternativeDocuments,
      emergency_contact: documents.emergencyContact,
      medical_info: documents.medicalInfo,
      dietary_restrictions: documents.preferences?.dietaryRestrictions,
      special_assistance: documents.medicalInfo?.specialNeeds,
      visa_requirements: documents.visaRequirements,
      frequent_flyer_programs: documents.frequentFlyerPrograms,
      user_preferences: {
        ...(documents.preferences || {}),
        seat_preference: documents.preferences?.seatPreference
      },
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('user_management')
      .update(updateData)
      .eq('user_id', userId)
      .select();

    if (error) {
      console.error('[USER_TRAVEL_DOCS] Error updating user data:', error);
      throw error;
    }

    console.log('[USER_TRAVEL_DOCS] Travel documents updated successfully');
    return { success: true, data };

  } catch (error) {
    console.error('[USER_TRAVEL_DOCS] Error updating travel documents:', error);
    throw error;
  }
};

// Get visa requirements for destination
export const getVisaRequirements = async (nationality, destinationCountry) => {
  // Mock visa requirements - in production, this would come from a database or API
  try {
    const supabase = await getSupabase();

    // This would be a separate visa_requirements table in production
    const mockVisaRequirements = {
      // South African citizens
      'ZA': {
        'GB': { visaRequired: false, maxStay: 90, notes: 'Visa-free for tourism/business up to 90 days' },
        'AE': { visaRequired: true, maxStay: 90, notes: 'Visa on arrival available' },
        'US': { visaRequired: true, maxStay: 180, notes: 'Non-immigrant visa required' },
        'AU': { visaRequired: true, maxStay: 90, notes: 'Native Olympic visitor visa' }
      }
      // Add other nationalities as needed
    };

    return mockVisaRequirements[nationality]?.[destinationCountry] || {
      visaRequired: null,
      maxStay: null,
      notes: 'Visa requirements unknown. Please check with embassy or consulate.'
    };

  } catch (error) {
    console.error('[VISA_REQUIREMENTS] Error fetching visa requirements:', error);
    return {
      visaRequired: null,
      maxStay: null,
      notes: 'Unable to determine visa requirements. Please check manually.'
    };
  }
};

// Validate travel document completeness for booking
export const validateTravelDocumentsForBooking = async (userId, destinationCountry) => {
  const documents = await getUserTravelDocuments(userId);
  const validity = await checkPassportValidity(userId, destinationCountry);

  const validationResults = {
    passportValid: validity.isValid,
    passportWarnings: validity.warning,
    documents: [],
    missingInfo: [],
    readinessStatus: 'unknown'
  };

  // Check passport
  if (!documents.passport.number) {
    validationResults.missingInfo.push('Passport number not found');
  }

  if (!documents.passport.expiryDate) {
    validationResults.missingInfo.push('Passport expiry date not set');
  }

  // Check emergency contact
  if (!documents.emergencyContact.name) {
    validationResults.missingInfo.push('Emergency contact information missing');
  }

  // Determine readiness status
  if (validationResults.passportValid && validationResults.missingInfo.length === 0) {
    validationResults.readinessStatus = 'ready';
  } else if (validationResults.passportValid && validationResults.missingInfo.length > 0) {
    validationResults.readinessStatus = 'incomplete';
  } else {
    validationResults.readinessStatus = 'not_ready';
  }

  return validationResults;
};

export default {
  getUserTravelDocuments,
  checkPassportValidity,
  updateUserTravelDocuments,
  getVisaRequirements,
  validateTravelDocumentsForBooking
};
