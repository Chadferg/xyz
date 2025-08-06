import express from 'express';
import { getSupabase } from '../utils/supabase-client.js';

const router = express.Router();

// Helper function to get organisation ID using direct query
async function getOrganisationId(req) {
  const supabase = await getSupabase();
  const { data: userData } = await supabase.auth.getUser();
  
  if (!userData.user) {
    throw new Error('User not authenticated');
  }

  // Get organisation from user_organizations using direct query
  const { data: orgData } = await supabase
    .from('user_organizations')
    .select('organization_id')
    .eq('user_id', userData.user.id)
    .single();

  return orgData?.organization_id;
}

// GET all discipline-document paths for organisation
router.get('/discipline-document-paths', async (req, res) => {
  try {
    const organisationId = await getOrganisationId(req);
    const supabase = await getSupabase();

    const { data, error } = await supabase
      .from('discipline_document_paths')
      .select(`
        *,
        disciplines!inner(name, code),
        document_types_by_discipline!inner(name, code)
      `)
      .eq('organization_id', organisationId)
      .order('discipline_id')
      .order('document_type_id');

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Error fetching discipline-document paths:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET paths by discipline
router.get('/discipline-document-paths/discipline/:disciplineId', async (req, res) => {
  try {
    const organisationId = await getOrganisationId(req);
    const { disciplineId } = req.params;
    const supabase = await getSupabase();

    const { data, error } = await supabase
      .from('discipline_document_paths')
      .select(`
        *,
        disciplines!inner(name, code),
        document_types_by_discipline!inner(name, code)
      `)
      .eq('organization_id', organisationId)
      .eq('discipline_id', disciplineId)
      .order('document_type_id');

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Error fetching paths by discipline:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET specific path by discipline and document type
router.get('/discipline-document-paths/discipline/:disciplineId/document-type/:documentTypeId', async (req, res) => {
  try {
    const organisationId = await getOrganisationId(req);
    const { disciplineId, documentTypeId } = req.params;
    const supabase = await getSupabase();

    const { data, error } = await supabase
      .from('discipline_document_paths')
      .select(`
        *,
        disciplines!inner(name, code),
        document_types_by_discipline!inner(name, code)
      `)
      .eq('organization_id', organisationId)
      .eq('discipline_id', disciplineId)
      .eq('document_type_id', documentTypeId)
      .single();

    if (error) throw error;

    res.json(data || null);
  } catch (error) {
    console.error('Error fetching specific path:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST create new discipline-document path
router.post('/discipline-document-paths', async (req, res) => {
  try {
    const organisationId = await getOrganisationId(req);
    const supabase = await getSupabase();
    
    const { discipline_id, document_type_id, path_configuration, path_template } = req.body;

    if (!discipline_id || !document_type_id || !path_configuration || !path_template) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if path already exists for this discipline-document type
    const { data: existing } = await supabase
      .from('discipline_document_paths')
      .select('id')
      .eq('organization_id', organisationId)
      .eq('discipline_id', discipline_id)
      .eq('document_type_id', document_type_id)
      .single();

    if (existing) {
      return res.status(409).json({ 
        error: 'Path already exists for this discipline-document type combination',
        existing_id: existing.id 
      });
    }

    const { data, error } = await supabase
      .from('discipline_document_paths')
      .insert({
        organization_id: organisationId,
        discipline_id,
        document_type_id,
        path_configuration,
        path_template,
        created_by: (await supabase.auth.getUser()).data.user.id
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (error) {
    console.error('Error creating discipline-document path:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT update existing path
router.put('/discipline-document-paths/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const organisationId = await getOrganisationId(req);
    const supabase = await getSupabase();
    
    const { path_configuration, path_template, is_active, is_default } = req.body;

    const { data, error } = await supabase
      .from('discipline_document_paths')
      .update({
        path_configuration,
        path_template,
        is_active,
        is_default,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('organization_id', organisationId)
      .select()
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Path not found' });

    res.json(data);
  } catch (error) {
    console.error('Error updating discipline-document path:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE path
router.delete('/discipline-document-paths/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const organisationId = await getOrganisationId(req);
    const supabase = await getSupabase();

    const { error } = await supabase
      .from('discipline_document_paths')
      .delete()
      .eq('id', id)
      .eq('organization_id', organisationId);

    if (error) throw error;

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting discipline-document path:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET paths grouped by discipline
router.get('/discipline-document-paths/grouped', async (req, res) => {
  try {
    const organisationId = await getOrganisationId(req);
    const supabase = await getSupabase();

    const { data, error } = await supabase
      .from('discipline_document_paths')
      .select(`
        *,
        disciplines!inner(id, name, code),
        document_types_by_discipline!inner(id, name, code)
      `)
      .eq('organization_id', organisationId)
      .eq('is_active', true)
      .order('disciplines(name)')
      .order('document_types_by_discipline(name)');

    if (error) throw error;

    // Group by discipline
    const grouped = data.reduce((acc, item) => {
      const disciplineName = item.disciplines.name;
      if (!acc[disciplineName]) {
        acc[disciplineName] = {
          discipline: item.disciplines,
          documentTypes: []
        };
      }
      acc[disciplineName].documentTypes.push({
        documentType: item.document_types_by_discipline,
        path: item
      });
      return acc;
    }, {});

    res.json(grouped);
  } catch (error) {
    console.error('Error fetching grouped paths:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
