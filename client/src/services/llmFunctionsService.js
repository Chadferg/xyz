import { supabase } from './supabaseClient';

export const getLLMFunctions = async (functionType) => {
  const { data, error } = await supabase
    .from('llm_functions')
    .select('*')
    .eq('function_type', functionType)
    .order('name', { ascending: true });

  if (error) throw error;
  return data;
};

export const createLLMFunction = async (functionData) => {
  const { data, error } = await supabase
    .from('llm_functions')
    .insert(functionData)
    .select();

  if (error) throw error;
  return data[0];
};

export const updateLLMFunction = async (id, updates) => {
  const { data, error } = await supabase
    .from('llm_functions')
    .update(updates)
    .eq('id', id)
    .select();

  if (error) throw error;
  return data[0];
};

export const deleteLLMFunction = async (id) => {
  const { error } = await supabase
    .from('llm_functions')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return true;
};
