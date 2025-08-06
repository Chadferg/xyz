-- Drop existing table and recreate
DROP TABLE IF EXISTS role_definitions CASCADE;

-- Create role_definitions table
CREATE TABLE role_definitions (
    id SERIAL PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL UNIQUE,
    permissions JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insert base roles with their permissions
INSERT INTO role_definitions (role_name, permissions) VALUES
-- Admin role has all permissions
('admin', '{
    "read": ["all"],
    "write": ["all"],
    "modal": ["all"],
    "button": ["all"]
}'),

-- Page-specific roles with granular permissions
('0300_admin_user', '{
    "read": ["0300"],
    "write": ["0300"],
    "modal": ["0300"],
    "button": ["0300:add", "0300:edit", "0300:delete"]
}'),

('0300_admin_viewer', '{
    "read": ["0300"],
    "modal": ["0300:view"]
}'),

('0400_commercial_user', '{
    "read": ["0400"],
    "write": ["0400"],
    "modal": ["0400"],
    "button": ["0400:add", "0400:edit", "0400:delete"]
}'),

('0400_commercial_viewer', '{
    "read": ["0400"],
    "modal": ["0400:view"]
}'),

('0500_contracts_pre_user', '{
    "read": ["0500"],
    "write": ["0500"],
    "modal": ["0500"],
    "button": ["0500:add", "0500:edit", "0500:delete"]
}'),

('0500_contracts_pre_viewer', '{
    "read": ["0500"],
    "modal": ["0500:view"]
}'),

('0550_contracts_post_user', '{
    "read": ["0550"],
    "write": ["0550"],
    "modal": ["0550"],
    "button": ["0550:add", "0550:edit", "0550:delete"]
}'),

('0550_contracts_post_viewer', '{
    "read": ["0550"],
    "modal": ["0550:view"]
}'),

('0600_construction_user', '{
    "read": ["0600"],
    "write": ["0600"],
    "modal": ["0600"],
    "button": ["0600:add", "0600:edit", "0600:delete"]
}'),

('0600_construction_viewer', '{
    "read": ["0600"],
    "modal": ["0600:view"]
}'),

('0700_architectural_user', '{
    "read": ["0700"],
    "write": ["0700"],
    "modal": ["0700"],
    "button": ["0700:add", "0700:edit", "0700:delete"]
}'),

('0700_architectural_viewer', '{
    "read": ["0700"],
    "modal": ["0700:view"]
}'),

('0800_civils_user', '{
    "read": ["0800"],
    "write": ["0800"],
    "modal": ["0800"],
    "button": ["0800:add", "0800:edit", "0800:delete"]
}'),

('0800_civils_viewer', '{
    "read": ["0800"],
    "modal": ["0800:view"]
}'),

('0900_board_user', '{
    "read": ["0900"],
    "write": ["0900"],
    "modal": ["0900"],
    "button": ["0900:add", "0900:edit", "0900:delete"]
}'),

('0900_board_viewer', '{
    "read": ["0900"],
    "modal": ["0900:view"]
}'),

('1000_electrical_user', '{
    "read": ["1000"],
    "write": ["1000"],
    "modal": ["1000"],
    "button": ["1000:add", "1000:edit", "1000:delete"]
}'),

('1000_electrical_viewer', '{
    "read": ["1000"],
    "modal": ["1000:view"]
}'),

('1100_mechanical_user', '{
    "read": ["1100"],
    "write": ["1100"],
    "modal": ["1100"],
    "button": ["1100:add", "1100:edit", "1100:delete"]
}'),

('1100_mechanical_viewer', '{
    "read": ["1100"],
    "modal": ["1100:view"]
}'),

('1200_director_user', '{
    "read": ["1200"],
    "write": ["1200"],
    "modal": ["1200"],
    "button": ["1200:add", "1200:edit", "1200:delete"]
}'),

('1200_director_viewer', '{
    "read": ["1200"],
    "modal": ["1200:view"]
}'),

('1300_docontrol_user', '{
    "read": ["1300"],
    "write": ["1300"],
    "modal": ["1300"],
    "button": ["1300:add", "1300:edit", "1300:delete"]
}'),

('1300_docontrol_viewer', '{
    "read": ["1300"],
    "modal": ["1300:view"]
}'),

('1400_environmental_user', '{
    "read": ["1400"],
    "write": ["1400"],
    "modal": ["1400"],
    "button": ["1400:add", "1400:edit", "1400:delete"]
}'),

('1400_environmental_viewer', '{
    "read": ["1400"],
    "modal": ["1400:view"]
}'),

('1500_ethics_user', '{
    "read": ["1500"],
    "write": ["1500"],
    "modal": ["1500"],
    "button": ["1500:add", "1500:edit", "1500:delete"]
}'),

('1500_ethics_viewer', '{
    "read": ["1500"],
    "modal": ["1500:view"]
}'),

('1600_finance_user', '{
    "read": ["1600"],
    "write": ["1600"],
    "modal": ["1600"],
    "button": ["1600:add", "1600:edit", "1600:delete"]
}'),

('1600_finance_viewer', '{
    "read": ["1600"],
    "modal": ["1600:view"]
}'),

('1700_governance_user', '{
    "read": ["1700"],
    "write": ["1700"],
    "modal": ["1700"],
    "button": ["1700:add", "1700:edit", "1700:delete"]
}'),

('1700_governance_viewer', '{
    "read": ["1700"],
    "modal": ["1700:view"]
}'),

('1800_health_user', '{
    "read": ["1800"],
    "write": ["1800"],
    "modal": ["1800"],
    "button": ["1800:add", "1800:edit", "1800:delete"]
}'),

('1800_health_viewer', '{
    "read": ["1800"],
    "modal": ["1800:view"]
}'),

('1900_pr_user', '{
    "read": ["1900"],
    "write": ["1900"],
    "modal": ["1900"],
    "button": ["1900:add", "1900:edit", "1900:delete"]
}'),

('1900_pr_viewer', '{
    "read": ["1900"],
    "modal": ["1900:view"]
}'),

('2000_hr_user', '{
    "read": ["2000"],
    "write": ["2000"],
    "modal": ["2000"],
    "button": ["2000:add", "2000:edit", "2000:delete"]
}'),

('2000_hr_viewer', '{
    "read": ["2000"],
    "modal": ["2000:view"]
}'),

('2050_it_user', '{
    "read": ["2050"],
    "write": ["2050"],
    "modal": ["2050"],
    "button": ["2050:add", "2050:edit", "2050:delete"]
}'),

('2050_it_viewer', '{
    "read": ["2050"],
    "modal": ["2050:view"]
}'),

('2100_local_user', '{
    "read": ["2100"],
    "write": ["2100"],
    "modal": ["2100"],
    "button": ["2100:add", "2100:edit", "2100:delete"]
}'),

('2100_local_viewer', '{
    "read": ["2100"],
    "modal": ["2100:view"]
}'),

('2200_logistics_user', '{
    "read": ["2200"],
    "write": ["2200"],
    "modal": ["2200"],
    "button": ["2200:add", "2200:edit", "2200:delete"]
}'),

('2200_logistics_viewer', '{
    "read": ["2200"],
    "modal": ["2200:view"]
}'),

('2300_operations_user', '{
    "read": ["2300"],
    "write": ["2300"],
    "modal": ["2300"],
    "button": ["2300:add", "2300:edit", "2300:delete"]
}'),

('2300_operations_viewer', '{
    "read": ["2300"],
    "modal": ["2300:view"]
}'),

('2400_procurement_user', '{
    "read": ["2400"],
    "write": ["2400"],
    "modal": ["2400"],
    "button": ["2400:add", "2400:edit", "2400:delete"]
}'),

('2400_procurement_viewer', '{
    "read": ["2400"],
    "modal": ["2400:view"]
}'),

('2500_projcontrols_user', '{
    "read": ["2500"],
    "write": ["2500"],
    "modal": ["2500"],
    "button": ["2500:add", "2500:edit", "2500:delete"]
}'),

('2500_projcontrols_viewer', '{
    "read": ["2500"],
    "modal": ["2500:view"]
}'),

('2600_qa_user', '{
    "read": ["2600"],
    "write": ["2600"],
    "modal": ["2600"],
    "button": ["2600:add", "2600:edit", "2600:delete"]
}'),

('2600_qa_viewer', '{
    "read": ["2600"],
    "modal": ["2600:view"]
}'),

('2700_safety_user', '{
    "read": ["2700"],
    "write": ["2700"],
    "modal": ["2700"],
    "button": ["2700:add", "2700:edit", "2700:delete"]
}'),

('2700_safety_viewer', '{
    "read": ["2700"],
    "modal": ["2700:view"]
}'),

('2800_security_user', '{
    "read": ["2800"],
    "write": ["2800"],
    "modal": ["2800"],
    "button": ["2800:add", "2800:edit", "2800:delete"]
}'),

('2800_security_viewer', '{
    "read": ["2800"],
    "modal": ["2800:view"]
}'),

('2900_qc_user', '{
    "read": ["2900"],
    "write": ["2900"],
    "modal": ["2900"],
    "button": ["2900:add", "2900:edit", "2900:delete"]
}'),

('2900_qc_viewer', '{
    "read": ["2900"],
    "modal": ["2900:view"]
}'),

('3000_landscaping_user', '{
    "read": ["3000"],
    "write": ["3000"],
    "modal": ["3000"],
    "button": ["3000:add", "3000:edit", "3000:delete"]
}'),

('3000_landscaping_viewer', '{
    "read": ["3000"],
    "modal": ["3000:view"]
}'),

('4000_other_party_user', '{
    "read": ["4000"],
    "write": ["4000"],
    "modal": ["4000"],
    "button": ["4000:add", "4000:edit", "4000:delete"]
}'),

('4000_other_party_viewer', '{
    "read": ["4000"],
    "modal": ["4000:view"]
}');

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_role_definitions_updated_at
    BEFORE UPDATE ON role_definitions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
