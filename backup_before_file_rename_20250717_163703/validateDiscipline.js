import { getSupabaseClient } from '../controllers/document-management-controller.js';

export const validateContractsDiscipline = async (req, res, next) => {
  const { discipline_code } = req.query;
  
  if (discipline_code !== '00435') {
    return next(); // Skip validation for other disciplines
  }

  try {
    const supabase = getSupabaseClient();
    
    // 1. Validate page exists
    const { data: page } = await supabase
      .from('pages')
      .select('id, organization_id')
      .ilike('page_number', '00435%')
      .limit(1)
      .single();

    if (!page) {
      return res.status(404).json({ 
        error: 'Invalid discipline: No Contracts Post-award page found' 
      });
    }

    // 2. Validate user has access to organization
    const { data: userOrg } = await supabase
      .from('user_organizations')
      .select('user_id')
      .eq('organization_id', page.organization_id)
      .eq('user_id', req.user.id)
      .single();

    if (!userOrg) {
      return res.status(403).json({ 
        error: 'Access denied: User not authorized for this discipline' 
      });
    }

    // 3. Validate document store exists
    const { data: store } = await supabase
      .from('document_stores')
      .select('id, metadata')
      .eq('name', '00435-Contracts post-award')
      .single();

    if (!store) {
      return res.status(404).json({ 
        error: 'Document store not configured for Contracts Post-award' 
      });
    }

    req.validatedStore = store;
    next();
  } catch (error) {
    console.error('Discipline validation error:', error);
    res.status(500).json({ error: 'Discipline validation failed' });
  }
};
