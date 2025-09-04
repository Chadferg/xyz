import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../index';

// Define the types for our safety data
export interface SafetyIncident {
  id: string;
  incidentType: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  location?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  };
  photos: Array<{
    uri: string;
    timestamp: string;
    location?: any;
  }>;
  status: 'reported' | 'investigating' | 'resolved' | 'closed';
  synced: boolean;
  reportedBy: string;
  reportedAt: string;
}

export interface SafetyHazard {
  id: string;
  hazardType: string;
  description: string;
  riskLevel: 'low' | 'medium' | 'high';
  location?: {
    latitude: number;
    longitude: number;
  };
  status: 'active' | 'mitigated' | 'closed';
  synced: boolean;
}

// Define the state structure
interface SafetyState {
  incidents: SafetyIncident[];
  hazards: SafetyHazard[];
  loading: boolean;
  error: string | null;
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';
}

// Initial state
const initialState: SafetyState = {
  incidents: [],
  hazards: [],
  loading: false,
  error: null,
  syncStatus: 'idle',
};

// Async thunks for API operations
export const addIncident = createAsyncThunk<
  SafetyIncident,
  Omit<SafetyIncident, 'id' | 'synced' | 'reportedAt'>,
  { state: RootState }
>(
  'safety/addIncident',
  async (incidentData, { rejectWithValue }) => {
    try {
      const newIncident: SafetyIncident = {
        ...incidentData,
        id: `incident_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        synced: false,
        reportedAt: new Date().toISOString(),
      };

      // Here you would integrate with your backend API
      // For now, return the incident with synced: false for offline support
      return newIncident;
    } catch (error) {
      return rejectWithValue('Failed to add incident');
    }
  }
);

// Create the slice
const safetySlice = createSlice({
  name: 'safety',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSyncStatus: (state, action: PayloadAction<'idle' | 'syncing' | 'success' | 'error'>) => {
      state.syncStatus = action.payload;
    },
    updateIncident: (state, action: PayloadAction<Partial<SafetyIncident> & { id: string }>) => {
      const index = state.incidents.findIndex(incident => incident.id === action.payload.id);
      if (index !== -1) {
        state.incidents[index] = { ...state.incidents[index], ...action.payload };
      }
    },
    addHazard: (state, action: PayloadAction<SafetyHazard>) => {
      state.hazards.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Add incident
      .addCase(addIncident.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addIncident.fulfilled, (state, action) => {
        state.loading = false;
        state.incidents.unshift(action.payload);
      })
      .addCase(addIncident.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const { clearError, setSyncStatus, updateIncident, addHazard } = safetySlice.actions;

// Export reducer
export default safetySlice.reducer;
