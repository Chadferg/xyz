import * as SQLite from 'expo-sqlite';
import { SafetyIncident, SafetyHazard } from '../store/slices/safetySlice';

// Equipment interface based on Supabase schema
export interface Equipment {
  id: string;
  name: string;
  equipmentCode?: string;
  type: string;
  subtype?: string;
  specifications?: any;
  make?: string;
  model?: string;
  serialNumber?: string;
  yearOfManufacture?: number;
  status: 'active' | 'maintenance' | 'decommissioned';
  location?: string;
  department?: string;
  fuelType?: string;
  lubricantType?: string;
  usageFrequency?: string;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  maintenanceCycleDays?: number;
  operatingHours?: number;
  active: boolean;
  archived?: boolean;
  requiresMsd?: boolean;
  synced: boolean;
  createdAt?: string;
  updatedAt?: string;
}

let db: any = null;
try {
  // Use the new expo-sqlite API for version 15+
  db = SQLite.openDatabaseSync('constructai_safety.db');

  // Test the database connection
  console.log('SQLite database initialized successfully');
} catch (error) {
  console.warn('SQLite database initialization failed:', error);
  // Create a mock database object as fallback
  db = {
    transaction: (callback: Function) => {
      console.log('Using fallback database - not persisting data');
      callback?.({
        executeSql: (query: string, params: any[], success?: Function, error?: Function) => {
          console.log('Fallback SQL execution:', query.substring(0, 50) + '...');
          success?.(null, { rows: { length: 0, item: () => null } });
        }
      });
    }
  };
}

// Database initialization
export const initDatabase = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      // Create incidents table
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS incidents (
          id TEXT PRIMARY KEY,
          incidentType TEXT NOT NULL,
          description TEXT NOT NULL,
          severity TEXT NOT NULL,
          location TEXT,
          photos TEXT,
          status TEXT DEFAULT 'reported',
          synced INTEGER DEFAULT 0,
          reportedBy TEXT,
          reportedAt TEXT NOT NULL,
          immediateActions TEXT
        )`,
        [],
        () => {
          console.log('Incidents table created successfully');
        },
        (_, error) => {
          console.error('Error creating incidents table:', error);
          return false;
        }
      );

      // Create hazards table
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS hazards (
          id TEXT PRIMARY KEY,
          hazardType TEXT NOT NULL,
          description TEXT NOT NULL,
          riskLevel TEXT NOT NULL,
          location TEXT,
          status TEXT DEFAULT 'active',
          synced INTEGER DEFAULT 0,
          reportedAt TEXT NOT NULL
        )`,
        [],
        () => {
          console.log('Hazards table created successfully');
        },
        (_, error) => {
          console.error('Error creating hazards table:', error);
          return false;
        }
      );

      // Create equipment table
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS equipment (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          equipmentCode TEXT,
          type TEXT NOT NULL,
          subtype TEXT,
          specifications TEXT,
          make TEXT,
          model TEXT,
          serialNumber TEXT,
          yearOfManufacture INTEGER,
          status TEXT DEFAULT 'active',
          location TEXT,
          department TEXT,
          fuelType TEXT,
          lubricantType TEXT,
          usageFrequency TEXT,
          lastMaintenanceDate TEXT,
          nextMaintenanceDate TEXT,
          maintenanceCycleDays INTEGER,
          operatingHours INTEGER,
          active INTEGER DEFAULT 1,
          archived INTEGER DEFAULT 0,
          requiresMsd INTEGER DEFAULT 0,
          synced INTEGER DEFAULT 0,
          createdAt TEXT,
          updatedAt TEXT
        )`,
        [],
        () => {
          console.log('Equipment table created successfully');
        },
        (_, error) => {
          console.error('Error creating equipment table:', error);
          return false;
        }
      );

      // Create sync_log table for tracking sync operations
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS sync_log (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          operation TEXT NOT NULL,
          recordId TEXT NOT NULL,
          recordType TEXT NOT NULL,
          timestamp TEXT NOT NULL,
          success INTEGER DEFAULT 0,
          error TEXT
        )`,
        [],
        () => {
          console.log('Sync log table created successfully');
        },
        (_, error) => {
          console.error('Error creating sync log table:', error);
          return false;
        }
      );
    }, (error) => {
      console.error('Transaction error:', error);
      reject(error);
    }, () => {
      console.log('Database initialized successfully');
      resolve();
    });
  });
};

// Equipment operations
export const saveEquipment = (equipment: Equipment): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        `INSERT OR REPLACE INTO equipment
         (id, name, equipmentCode, type, subtype, specifications, make, model, serialNumber, 
          yearOfManufacture, status, location, department, fuelType, lubricantType, usageFrequency,
          lastMaintenanceDate, nextMaintenanceDate, maintenanceCycleDays, operatingHours, 
          active, archived, requiresMsd, synced, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          equipment.id,
          equipment.name,
          equipment.equipmentCode || null,
          equipment.type,
          equipment.subtype || null,
          equipment.specifications ? JSON.stringify(equipment.specifications) : null,
          equipment.make || null,
          equipment.model || null,
          equipment.serialNumber || null,
          equipment.yearOfManufacture || null,
          equipment.status,
          equipment.location || null,
          equipment.department || null,
          equipment.fuelType || null,
          equipment.lubricantType || null,
          equipment.usageFrequency || null,
          equipment.lastMaintenanceDate || null,
          equipment.nextMaintenanceDate || null,
          equipment.maintenanceCycleDays || null,
          equipment.operatingHours || null,
          equipment.active ? 1 : 0,
          equipment.archived ? 1 : 0,
          equipment.requiresMsd ? 1 : 0,
          equipment.synced ? 1 : 0,
          equipment.createdAt || new Date().toISOString(),
          equipment.updatedAt || new Date().toISOString()
        ],
        () => {
          console.log('Equipment saved successfully:', equipment.id);
          resolve();
        },
        (_, error) => {
          console.error('Error saving equipment:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

export const getEquipment = (): Promise<Equipment[]> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        'SELECT * FROM equipment ORDER BY name',
        [],
        (_, { rows }) => {
          const equipment: Equipment[] = [];
          for (let i = 0; i < rows.length; i++) {
            const row = rows.item(i);
            const eq: Equipment = {
              id: row.id,
              name: row.name,
              equipmentCode: row.equipmentCode,
              type: row.type,
              subtype: row.subtype,
              specifications: row.specifications ? JSON.parse(row.specifications) : undefined,
              make: row.make,
              model: row.model,
              serialNumber: row.serialNumber,
              yearOfManufacture: row.yearOfManufacture,
              status: row.status as 'active' | 'maintenance' | 'decommissioned',
              location: row.location,
              department: row.department,
              fuelType: row.fuelType,
              lubricantType: row.lubricantType,
              usageFrequency: row.usageFrequency,
              lastMaintenanceDate: row.lastMaintenanceDate,
              nextMaintenanceDate: row.nextMaintenanceDate,
              maintenanceCycleDays: row.maintenanceCycleDays,
              operatingHours: row.operatingHours,
              active: row.active === 1,
              archived: row.archived === 1,
              requiresMsd: row.requiresMsd === 1,
              synced: row.synced === 1,
              createdAt: row.createdAt,
              updatedAt: row.updatedAt
            };
            equipment.push(eq);
          }
          resolve(equipment);
        },
        (_, error) => {
          console.error('Error getting equipment:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

export const getUnsyncedEquipment = (): Promise<Equipment[]> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        'SELECT * FROM equipment WHERE synced = 0',
        [],
        (_, { rows }) => {
          const equipment: Equipment[] = [];
          for (let i = 0; i < rows.length; i++) {
            const row = rows.item(i);
            const eq: Equipment = {
              id: row.id,
              name: row.name,
              equipmentCode: row.equipmentCode,
              type: row.type,
              subtype: row.subtype,
              specifications: row.specifications ? JSON.parse(row.specifications) : undefined,
              make: row.make,
              model: row.model,
              serialNumber: row.serialNumber,
              yearOfManufacture: row.yearOfManufacture,
              status: row.status as 'active' | 'maintenance' | 'decommissioned',
              location: row.location,
              department: row.department,
              fuelType: row.fuelType,
              lubricantType: row.lubricantType,
              usageFrequency: row.usageFrequency,
              lastMaintenanceDate: row.lastMaintenanceDate,
              nextMaintenanceDate: row.nextMaintenanceDate,
              maintenanceCycleDays: row.maintenanceCycleDays,
              operatingHours: row.operatingHours,
              active: row.active === 1,
              archived: row.archived === 1,
              requiresMsd: row.requiresMsd === 1,
              synced: false,
              createdAt: row.createdAt,
              updatedAt: row.updatedAt
            };
            equipment.push(eq);
          }
          resolve(equipment);
        },
        (_, error) => {
          console.error('Error getting unsynced equipment:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

export const updateEquipmentSyncStatus = (id: string, synced: boolean): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        'UPDATE equipment SET synced = ? WHERE id = ?',
        [synced ? 1 : 0, id],
        () => {
          console.log('Equipment sync status updated:', id);
          resolve();
        },
        (_, error) => {
          console.error('Error updating equipment sync status:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

export const deleteEquipment = (id: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        'DELETE FROM equipment WHERE id = ?',
        [id],
        () => {
          console.log('Equipment deleted:', id);
          resolve();
        },
        (_, error) => {
          console.error('Error deleting equipment:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

// Incident operations
export const saveIncident = (incident: SafetyIncident): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      const locationJson = incident.location ? JSON.stringify(incident.location) : null;
      const photosJson = incident.photos ? JSON.stringify(incident.photos) : null;

      tx.executeSql(
        `INSERT OR REPLACE INTO incidents
         (id, incidentType, description, severity, location, photos, status, synced, reportedBy, reportedAt, immediateActions)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          incident.id,
          incident.incidentType,
          incident.description,
          incident.severity,
          locationJson,
          photosJson,
          incident.status,
          incident.synced ? 1 : 0,
          incident.reportedBy,
          incident.reportedAt,
          incident.immediateActions || null
        ],
        () => {
          console.log('Incident saved successfully:', incident.id);
          resolve();
        },
        (_, error) => {
          console.error('Error saving incident:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

export const getIncidents = (): Promise<SafetyIncident[]> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        'SELECT * FROM incidents ORDER BY reportedAt DESC',
        [],
        (_, { rows }) => {
          const incidents: SafetyIncident[] = [];
          for (let i = 0; i < rows.length; i++) {
            const row = rows.item(i);
            const incident: SafetyIncident = {
              id: row.id,
              incidentType: row.incidentType,
              description: row.description,
              severity: row.severity,
              status: row.status,
              synced: row.synced === 1,
              reportedBy: row.reportedBy,
              reportedAt: row.reportedAt,
              immediateActions: row.immediateActions,
              location: row.location ? JSON.parse(row.location) : undefined,
              photos: row.photos ? JSON.parse(row.photos) : [],
              videos: [], // Initialize empty videos array
            };
            incidents.push(incident);
          }
          resolve(incidents);
        },
        (_, error) => {
          console.error('Error getting incidents:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

export const updateIncidentSyncStatus = (id: string, synced: boolean): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        'UPDATE incidents SET synced = ? WHERE id = ?',
        [synced ? 1 : 0, id],
        () => {
          console.log('Incident sync status updated:', id);
          resolve();
        },
        (_, error) => {
          console.error('Error updating incident sync status:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

export const updateHazardSyncStatus = (id: string, synced: boolean): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        'UPDATE hazards SET synced = ? WHERE id = ?',
        [synced ? 1 : 0, id],
        () => {
          console.log('Hazard sync status updated:', id);
          resolve();
        },
        (_, error) => {
          console.error('Error updating hazard sync status:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

export const deleteIncident = (id: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        'DELETE FROM incidents WHERE id = ?',
        [id],
        () => {
          console.log('Incident deleted:', id);
          resolve();
        },
        (_, error) => {
          console.error('Error deleting incident:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

// Hazard operations
export const saveHazard = (hazard: SafetyHazard): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      const locationJson = hazard.location ? JSON.stringify(hazard.location) : null;

      tx.executeSql(
        `INSERT OR REPLACE INTO hazards
         (id, hazardType, description, riskLevel, location, status, synced, reportedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          hazard.id,
          hazard.hazardType,
          hazard.description,
          hazard.riskLevel,
          locationJson,
          hazard.status,
          hazard.synced ? 1 : 0,
          new Date().toISOString()
        ],
        () => {
          console.log('Hazard saved successfully:', hazard.id);
          resolve();
        },
        (_, error) => {
          console.error('Error saving hazard:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

export const getHazards = (): Promise<SafetyHazard[]> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        'SELECT * FROM hazards ORDER BY reportedAt DESC',
        [],
        (_, { rows }) => {
          const hazards: SafetyHazard[] = [];
          for (let i = 0; i < rows.length; i++) {
            const row = rows.item(i);
            const hazard: SafetyHazard = {
              id: row.id,
              hazardType: row.hazardType,
              description: row.description,
              riskLevel: row.riskLevel,
              status: row.status,
              synced: row.synced === 1,
              location: row.location ? JSON.parse(row.location) : undefined,
            };
            hazards.push(hazard);
          }
          resolve(hazards);
        },
        (_, error) => {
          console.error('Error getting hazards:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

// Sync operations
export const getUnsyncedIncidents = (): Promise<SafetyIncident[]> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        'SELECT * FROM incidents WHERE synced = 0',
        [],
        (_, { rows }) => {
          const incidents: SafetyIncident[] = [];
          for (let i = 0; i < rows.length; i++) {
            const row = rows.item(i);
            const incident: SafetyIncident = {
              id: row.id,
              incidentType: row.incidentType,
              description: row.description,
              severity: row.severity,
              status: row.status,
              synced: false,
              reportedBy: row.reportedBy,
              reportedAt: row.reportedAt,
              immediateActions: row.immediateActions,
              location: row.location ? JSON.parse(row.location) : undefined,
              photos: row.photos ? JSON.parse(row.photos) : [],
              videos: [], // Initialize empty videos array
            };
            incidents.push(incident);
          }
          resolve(incidents);
        },
        (_, error) => {
          console.error('Error getting unsynced incidents:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

export const getUnsyncedHazards = (): Promise<SafetyHazard[]> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        'SELECT * FROM hazards WHERE synced = 0',
        [],
        (_, { rows }) => {
          const hazards: SafetyHazard[] = [];
          for (let i = 0; i < rows.length; i++) {
            const row = rows.item(i);
            const hazard: SafetyHazard = {
              id: row.id,
              hazardType: row.hazardType,
              description: row.description,
              riskLevel: row.riskLevel,
              status: row.status,
              synced: false,
              location: row.location ? JSON.parse(row.location) : undefined,
            };
            hazards.push(hazard);
          }
          resolve(hazards);
        },
        (_, error) => {
          console.error('Error getting unsynced hazards:', error);
          reject(error);
          return false;
        }
      );
    });
  });
};

// Database maintenance
export const clearDatabase = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql('DELETE FROM incidents', [], () => {
        tx.executeSql('DELETE FROM hazards', [], () => {
          tx.executeSql('DELETE FROM sync_log', [], () => {
            console.log('Database cleared successfully');
            resolve();
          }, (_, error) => {
            console.error('Error clearing sync_log:', error);
            reject(error);
            return false;
          });
        }, (_, error) => {
          console.error('Error clearing hazards:', error);
          reject(error);
          return false;
        });
      }, (_, error) => {
        console.error('Error clearing incidents:', error);
        reject(error);
        return false;
      });
    });
  });
};

export const getDatabaseStats = (): Promise<{
  incidentCount: number;
  hazardCount: number;
  syncedIncidents: number;
  syncedHazards: number;
}> => {
  return new Promise((resolve, reject) => {
    db.transaction((tx: any) => {
      tx.executeSql('SELECT COUNT(*) as count FROM incidents', [], (_: any, incidentResult: any) => {
        const incidentCount = incidentResult.rows.item(0).count;

        tx.executeSql('SELECT COUNT(*) as count FROM hazards', [], (_: any, hazardResult: any) => {
          const hazardCount = hazardResult.rows.item(0).count;

          tx.executeSql('SELECT COUNT(*) as count FROM incidents WHERE synced = 1', [], (_: any, syncedIncidentResult: any) => {
            const syncedIncidents = syncedIncidentResult.rows.item(0).count;

            tx.executeSql('SELECT COUNT(*) as count FROM hazards WHERE synced = 1', [], (_: any, syncedHazardResult: any) => {
              const syncedHazards = syncedHazardResult.rows.item(0).count;

              resolve({
                incidentCount,
                hazardCount,
                syncedIncidents,
                syncedHazards,
              });
            }, (_: any, error: any) => {
              console.error('Error getting synced hazards count:', error);
              reject(error);
              return false;
            });
          }, (_: any, error: any) => {
            console.error('Error getting synced incidents count:', error);
            reject(error);
            return false;
          });
        }, (_: any, error: any) => {
          console.error('Error getting hazards count:', error);
          reject(error);
          return false;
        });
      }, (_: any, error: any) => {
        console.error('Error getting incidents count:', error);
        reject(error);
        return false;
      });
    });
  });
};
