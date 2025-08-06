-- SQL to add admin roles for each page section
INSERT INTO role_definitions (role_name, permissions) VALUES
('0300_admin_admin', '{
    "read": ["0300"],
    "write": ["0300"],
    "modal": ["0300"],
    "button": ["all"]
}'),

('0400_commercial_admin', '{
    "read": ["0400"],
    "write": ["0400"],
    "modal": ["0400"],
    "button": ["all"]
}'),

('0500_contracts_pre_admin', '{
    "read": ["0500"],
    "write": ["0500"],
    "modal": ["0500"],
    "button": ["all"]
}'),

('0550_contracts_post_admin', '{
    "read": ["0550"],
    "write": ["0550"],
    "modal": ["0550"],
    "button": ["all"]
}'),

('0600_construction_admin', '{
    "read": ["0600"],
    "write": ["0600"],
    "modal": ["0600"],
    "button": ["all"]
}'),

('0700_architectural_admin', '{
    "read": ["0700"],
    "write": ["0700"],
    "modal": ["0700"],
    "button": ["all"]
}'),

('0800_civils_admin', '{
    "read": ["0800"],
    "write": ["0800"],
    "modal": ["0800"],
    "button": ["all"]
}'),

('0900_board_admin', '{
    "read": ["0900"],
    "write": ["0900"],
    "modal": ["0900"],
    "button": ["all"]
}'),

('1000_electrical_admin', '{
    "read": ["1000"],
    "write": ["1000"],
    "modal": ["1000"],
    "button": ["all"]
}'),

('1100_mechanical_admin', '{
    "read": ["1100"],
    "write": ["1100"],
    "modal": ["1100"],
    "button": ["all"]
}'),

('1200_director_admin', '{
    "read": ["1200"],
    "write": ["1200"],
    "modal": ["1200"],
    "button": ["all"]
}'),

('1300_docontrol_admin', '{
    "read": ["1300"],
    "write": ["1300"],
    "modal": ["1300"],
    "button": ["all"]
}'),

('1400_environmental_admin', '{
    "read": ["1400"],
    "write": ["1400"],
    "modal": ["1400"],
    "button": ["all"]
}'),

('1500_ethics_admin', '{
    "read": ["1500"],
    "write": ["1500"],
    "modal": ["1500"],
    "button": ["all"]
}'),

('1600_finance_admin', '{
    "read": ["1600"],
    "write": ["1600"],
    "modal": ["1600"],
    "button": ["all"]
}'),

('1700_governance_admin', '{
    "read": ["1700"],
    "write": ["1700"],
    "modal": ["1700"],
    "button": ["all"]
}'),

('1800_health_admin', '{
    "read": ["1800"],
    "write": ["1800"],
    "modal": ["1800"],
    "button": ["all"]
}'),

('1900_pr_admin', '{
    "read": ["1900"],
    "write": ["1900"],
    "modal": ["1900"],
    "button": ["all"]
}'),

('2000_hr_admin', '{
    "read": ["2000"],
    "write": ["2000"],
    "modal": ["2000"],
    "button": ["all"]
}'),

('2050_it_admin', '{
    "read": ["2050"],
    "write": ["2050"],
    "modal": ["2050"],
    "button": ["all"]
}'),

('2100_local_admin', '{
    "read": ["2100"],
    "write": ["2100"],
    "modal": ["2100"],
    "button": ["all"]
}'),

('2200_logistics_admin', '{
    "read": ["2200"],
    "write": ["2200"],
    "modal": ["2200"],
    "button": ["all"]
}'),

('2300_operations_admin', '{
    "read": ["2300"],
    "write": ["2300"],
    "modal": ["2300"],
    "button": ["all"]
}'),

('2400_procurement_admin', '{
    "read": ["2400"],
    "write": ["2400"],
    "modal": ["2400"],
    "button": ["all"]
}'),

('2500_projcontrols_admin', '{
    "read": ["2500"],
    "write": ["2500"],
    "modal": ["2500"],
    "button": ["all"]
}'),

('2600_qa_admin', '{
    "read": ["2600"],
    "write": ["2600"],
    "modal": ["2600"],
    "button": ["all"]
}'),

('2700_safety_admin', '{
    "read": ["2700"],
    "write": ["2700"],
    "modal": ["2700"],
    "button": ["all"]
}'),

('2800_security_admin', '{
    "read": ["2800"],
    "write": ["2800"],
    "modal": ["2800"],
    "button": ["all"]
}'),

('2900_qc_admin', '{
    "read": ["2900"],
    "write": ["2900"],
    "modal": ["2900"],
    "button": ["all"]
}'),

('3000_landscaping_admin', '{
    "read": ["3000"],
    "write": ["3000"],
    "modal": ["3000"],
    "button": ["all"]
}'),

('4000_other_party_admin', '{
    "read": ["4000"],
    "write": ["4000"],
    "modal": ["4000"],
    "button": ["all"]
}');
