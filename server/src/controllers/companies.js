import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const mockData = [
    { id: 1, name: 'Default Company', active: true },
    { id: 2, name: 'Test Company', active: true },
    { id: 3, name: 'Demo Company', active: true },
    { id: 4, name: 'Organisations - All', active: true }
];

// Create a mock client for development
function createMockClient() {
    return {
        from: () => ({
            select: () => ({
                eq: () => ({
                    order: () => Promise.resolve({ data: mockData, error: null })
                }),
                order: () => Promise.resolve({ data: mockData, error: null })
            })
        })
    };
}

// Get the appropriate client based on environment
const isDevMode = process.env.NODE_ENV === 'development' || !process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY;
const supabase = isDevMode
    ? createMockClient()
    : createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

export async function getCompanies(req, res) {
    try {
        if (isDevMode) {
            return res.json({ data: mockData });
        }

        const { data, error } = await supabase
            .from('companies')
            .select('*')
            .order('name');

        if (error) {
            console.error('Error fetching companies:', error);
            return res.status(500).json({ error: 'Failed to fetch companies' });
        }

        res.json({ data });
    } catch (err) {
        console.error('Server error:', err);
        if (isDevMode) {
            return res.json({ data: mockData });
        }
        res.status(500).json({ error: 'Internal server error' });
    }
}

export async function getActiveCompanies(req, res) {
    try {
        if (isDevMode) {
            return res.json({ data: mockData });
        }

        const { data, error } = await supabase
            .from('companies')
            .select('*')
            .eq('active', true)
            .order('name');

        if (error) {
            console.error('Error fetching active companies:', error);
            return res.status(500).json({ error: 'Failed to fetch companies' });
        }

        res.json({ data });
    } catch (err) {
        console.error('Server error:', err);
        if (isDevMode) {
            return res.json({ data: mockData });
        }
        res.status(500).json({ error: 'Internal server error' });
    }
}
