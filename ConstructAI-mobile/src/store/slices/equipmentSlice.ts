import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// Define the types for equipment maintenance data
export interface Equipment {
  id: string;
  assetTag: string;
  name: string;
  model: string;
  serialNumber: string;
  category: 'heavy_machinery' | 'vehicles' | 'power_tools' | 'safety_equipment' | 'hand_tools';
  status: 'operational' | 'maintenance_required' | 'critical' | 'out_of_service' | 'disposed';
  location: {
    site: string;
    zone: string;
    gpsLat?: number;
    gpsLng?: number;
  };
  condition: {
    overallHealth: number; // 0-100
    lastInspection: string;
    nextInspection: string;
    criticality: 'low' | 'medium' | 'high' | 'critical';
    faultRisk: number;
  };
  sensorData: {
    engineHours: number;
    fuelLevel: number;
    oilPressure: number;
    temperature: number;
    vibration: number;
    batteryVoltage: number;
  };
  maintenance: {
    schedule: MaintenanceSchedule[];
    history: MaintenanceRecord[];
    upcoming: UpcomingMaintenance[];
    costStats: {
      totalCost: number;
      last6MonthsCost: number;
      averageCostPerMonth: number;
    };
  };
  aiPredictions: AIPredictions;
  createdAt: string;
  lastUpdated: string;
}

export interface MaintenanceSchedule {
  id: string;
  type: 'preventive' | 'predictive' | 'condition_based' | 'corrective';
  title: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually';
  estimatedDuration: number; // hours
  laborCost: number;
  partsCost: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  aiGenerated: boolean;
  confidence: number;
  nextDue: string;
  assignedTo?: string;
  status: 'scheduled' | 'overdue' | 'completed' | 'cancelled';
}

export interface MaintenanceRecord {
  id: string;
  type: string;
  description: string;
  completedDate: string;
  duration: number; // hours
  cost: number;
  technician: string;
  parts: PartUsage[];
  notes: string;
  photos: string[];
  aiConfidence: number;
  recommendations: string[];
}

export interface PartUsage {
  partId: string;
  name: string;
  quantity: number;
  unitCost: number;
  supplier: string;
}

export interface UpcomingMaintenance {
  id: string;
  equipmentId: string;
  title: string;
  dueDate: string;
  daysUntil: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedCost: number;
  aiPrediction: boolean;
  aiConfidence: number;
  aiReason: string;
}

export interface AIPredictions {
  failureProbability: number; // 0-100
  nextFailure: string; // predicted date
  recommendedActions: AIAction[];
  savings: {
    predictedDownTime: number;
    costSavings: number;
    timeSavings: number;
  };
  trends: {
    usagePattern: 'stable' | 'increasing' | 'decreasing';
    wearRate: number;
    efficiencyScore: number;
  };
}

export interface AIAction {
  action: string;
  priority: 'immediate' | 'short_term' | 'long_term';
  confidence: number;
  expectedImpact: number; // 0-100%
  estimatedCost: number;
  estimatedTime: number; // hours
}

export interface MaintenanceAlert {
  id: string;
  equipmentId: string;
  type: 'maintenance_due' | 'sensor_anomaly' | 'failure_warning' | 'condition_change';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  aiRecommendation: string;
  predictedTime: string;
  costEstimate: number;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  createdAt: string;
}

// Define the state structure
interface EquipmentState {
  equipment: Equipment[];
  alerts: MaintenanceAlert[];
  maintenanceTasks: MaintenanceSchedule[];
  loading: boolean;
  error: string | null;
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';

  // AI Analytics
  aiInsights: {
    totalEquipment: number;
    avgHealthScore: number;
    criticalEquipment: number;
    upcomingMaintenance: number;
    costSavings: number;
    predictionsAccuracy: number;
    optimizationOpportunities: number;
  };

  // Filters and search
  filters: {
    category: string;
    status: string;
    location: string;
    healthRange: [number, number];
  };

  // Real-time monitoring
  sensorAlerts: {
    equipment: Equipment[];
    thresholdViolations: number;
    activeMonitors: number;
  };
}

// Async thunks for AI maintenance operations
export const generateAIPrediction = createAsyncThunk(
  'equipment/generatePrediction',
  async ({ equipmentId }: { equipmentId: string }) => {
    // Simulate AI prediction generation
    await new Promise(resolve => setTimeout(resolve, 2000));

    return {
      equipmentId,
      predictions: {
        failureProbability: Math.random() * 30 + 5, // 5-35%
        nextFailure: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        recommendedActions: [
          {
            action: 'Schedule routine inspection',
            priority: 'short_term',
            confidence: 0.89,
            expectedImpact: 85,
            estimatedCost: 450,
            estimatedTime: 2,
          },
          {
            action: 'Oil and filter change',
            priority: 'medium_term',
            confidence: 0.76,
            expectedImpact: 70,
            estimatedCost: 320,
            estimatedTime: 1.5,
          },
        ],
        savings: {
          predictedDownTime: 8,
          costSavings: 2400,
          timeSavings: Math.floor(Math.random() * 12) + 8,
        },
        trends: {
          usagePattern: 'stable' as const,
          wearRate: Math.random() * 15 + 5,
          efficiencyScore: Math.random() * 20 + 75,
        },
      },
    };
  }
);

export const scheduleMaintenance = createAsyncThunk(
  'equipment/scheduleMaintenance',
  async ({ equipmentId, type, dueDate }: { equipmentId: string; type: string; dueDate: string }) => {
    // Simulate scheduling AI-powered maintenance
    await new Promise(resolve => setTimeout(resolve, 1500));

    const confidence = Math.random() * 0.3 + 0.7; // 70-100%
    const estimatedCost = Math.floor(Math.random() * 800) + 200;

    return {
      equipmentId,
      schedule: {
        id: `schedule_${Date.now()}`,
        type: 'predictive',
        title: `AI Predictive ${type} Maintenance`,
        description: 'Scheduled based on AI analysis of usage patterns and sensor data',
        frequency: 'as_needed',
        estimatedDuration: Math.floor(Math.random() * 8) + 1,
        laborCost: Math.floor(estimatedCost * 0.3),
        partsCost: Math.floor(estimatedCost * 0.7),
        priority: 'high',
        aiGenerated: true,
        confidence,
        nextDue: dueDate,
        status: 'scheduled',
      },
    };
  }
);

export const generateMaintenanceReport = createAsyncThunk(
  'equipment/generateReport',
  async ({ equipmentId, type }: { equipmentId: string; type: 'summary' | 'detail' | 'cost_analysis' }) => {
    await new Promise(resolve => setTimeout(resolve, 2500));

    return {
      reportType: type,
      equipmentId,
      generatedAt: new Date().toISOString(),
      sections: {
        summary: {
          totalHours: Math.floor(Math.random() * 500) + 200,
          totalCost: Math.floor(Math.random() * 25000) + 10000,
          maintenanceCount: Math.floor(Math.random() * 15) + 5,
          avgDowntime: Math.floor(Math.random() * 12) + 2,
        },
        aiInsights: {
          predictiveAccuracy: 0.87,
          costSavings: Math.floor(Math.random() * 10000) + 5000,
          downtimeReduction: Math.floor(Math.random() * 30) + 20,
          recommendations: [
            'Implement IoT sensor upgrade for 85% of equipment',
            'Adopt predictive scheduling for top 10 assets',
            'Optimize parts inventory for quick replacements',
          ],
        },
      },
    };
  }
);

// Create the slice
const equipmentSlice = createSlice({
  name: 'equipment',
  initialState: {
    equipment: [],
    alerts: [],
    maintenanceTasks: [],
    loading: false,
    error: null,
    syncStatus: 'idle',

    aiInsights: {
      totalEquipment: 0,
      avgHealthScore: 85.5,
      criticalEquipment: 0,
      upcomingMaintenance: 0,
      costSavings: 0,
      predictionsAccuracy: 89.2,
      optimizationOpportunities: 0,
    },

    filters: {
      category: 'all',
      status: 'all',
      location: 'all',
      healthRange: [0, 100],
    },

    sensorAlerts: {
      equipment: [],
      thresholdViolations: 0,
      activeMonitors: 0,
    },
  } as EquipmentState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSyncStatus: (state, action: PayloadAction<'idle' | 'syncing' | 'success' | 'error'>) => {
      state.syncStatus = action.payload;
    },

    // Equipment operations
    updateEquipmentHealth: (state, action: PayloadAction<{ equipmentId: string; health: number; sensorData: Partial<Equipment['sensorData']> }>) => {
      const equipment = state.equipment.find(e => e.id === action.payload.equipmentId);
      if (equipment) {
        equipment.condition.overallHealth = action.payload.health;
        equipment.condition.lastUpdated = new Date().toISOString();
        Object.assign(equipment.sensorData, action.payload.sensorData);
      }
    },

    // Alert management
    addMaintenanceAlert: (state, action: PayloadAction<Omit<MaintenanceAlert, 'id' | 'createdAt' | 'acknowledged'>>) => {
      state.alerts.unshift({
        ...action.payload,
        id: `alert_${Date.now()}`,
        createdAt: new Date().toISOString(),
        acknowledged: false,
      });
    },
    acknowledgeAlert: (state, action: PayloadAction<string>) => {
      const alert = state.alerts.find(a => a.id === action.payload);
      if (alert) {
        alert.acknowledged = true;
        alert.acknowledgedBy = 'current_user';
        alert.acknowledgedAt = new Date().toISOString();
      }
    },

    // Maintenance operations
    completeMaintenanceTask: (state, action: PayloadAction<{ taskId: string; notes: string; photos: string[]; cost: number }>) => {
      const task = state.maintenanceTasks.find(t => t.id === action.payload.taskId);
      if (task) {
        task.status = 'completed';

        // Add to equipment maintenance history
        const equipment = state.equipment.find(e => e.maintenance.schedule.some(s => s.id === action.payload.taskId));
        if (equipment) {
          equipment.maintenance.history.push({
            id: `record_${Date.now()}`,
            type: task.title,
            description: task.description,
            completedDate: new Date().toISOString(),
            duration: task.estimatedDuration,
            cost: action.payload.cost,
            technician: 'current_user',
            parts: [],
            notes: action.payload.notes,
            photos: action.payload.photos,
            aiConfidence: task.confidence,
            recommendations: [],
          });
        }
      }
    },

    // AI insights updates
    updateAIInsights: (state, action: PayloadAction<Partial<EquipmentState['aiInsights']>>) => {
      state.aiInsights = { ...state.aiInsights, ...action.payload };
    },
    updateSensorAlerts: (state, action: PayloadAction<{ violations: number; monitored: number }>) => {
      state.sensorAlerts.thresholdViolations = action.payload.violations;
      state.sensorAlerts.activeMonitors = action.payload.monitored;
    },

    // Filter operations
    setFilters: (state, action: PayloadAction<Partial<EquipmentState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      // Generate prediction
      .addCase(generateAIPrediction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(generateAIPrediction.fulfilled, (state, action) => {
        state.loading = false;

        const equipment = state.equipment.find(e => e.id === action.payload.equipmentId);
        if (equipment) {
          equipment.aiPredictions = action.payload.predictions;
          state.aiInsights.optimizationOpportunities += 1;
        }
      })
      .addCase(generateAIPrediction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Schedule maintenance
      .addCase(scheduleMaintenance.fulfilled, (state, action) => {
        state.maintenanceTasks.push(action.payload.schedule);

        const equipment = state.equipment.find(e => e.id === action.payload.equipmentId);
        if (equipment) {
          equipment.maintenance.schedule.push(action.payload.schedule);
        }
      })

      // Generate report
      .addCase(generateMaintenanceReport.fulfilled, (state, action) => {
        // Report generation complete - could add to reports history
        console.log('Report generated:', action.payload);
      });
  },
});

// Export actions
export const {
  clearError,
  setSyncStatus,
  updateEquipmentHealth,
  addMaintenanceAlert,
  acknowledgeAlert,
  completeMaintenanceTask,
  updateAIInsights,
  updateSensorAlerts,
  setFilters,
} = equipmentSlice.actions;

// Export reducer
export default equipmentSlice.reducer;
