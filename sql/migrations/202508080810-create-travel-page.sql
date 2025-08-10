-- Create pages table if not exists
CREATE TABLE IF NOT EXISTS pages (
    id SERIAL PRIMARY KEY,
    page_number VARCHAR(5) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    path VARCHAR(255) NOT NULL,
    sectors VARCHAR[],
    organizations VARCHAR[],
    parent_page_number VARCHAR(5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert 00105 Travel Arrangements page
INSERT INTO pages (page_number, title, path, sectors, organizations, parent_page_number)
VALUES (
    '00105',
    'Travel Arrangements',
    '/00105-travel',
    ARRAY['administration'],
    ARRAY['default'],
    '00102'
)
ON CONFLICT (page_number) DO NOTHING;

-- Verify/Create 00102 Administration page if missing
INSERT INTO pages (page_number, title, path, sectors, organizations)
VALUES (
    '00102',
    'Administration',
    '/00102-administration',
    ARRAY['administration'],
    ARRAY['default']
)
ON CONFLICT (page_number) DO NOTHING;