-- Test script for CV Applications Schema
-- This script validates that the schema can be created without IMMUTABLE function errors

-- Test the IMMUTABLE wrapper function
SELECT 'Testing IMMUTABLE wrapper function...' as test_step;

-- This should work without errors now
DO $$
BEGIN
    -- Test the immutable function creation
    PERFORM cv_applications_search_vector('Test Name', 'Test Position', ARRAY['skill1', 'skill2']);
    RAISE NOTICE 'IMMUTABLE function test passed';
EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'IMMUTABLE function test failed: %', SQLERRM;
END $$;

-- Test full-text search index functionality
SELECT 'Testing full-text search functionality...' as test_step;

-- Test search functionality (this would use the GIN index)
DO $$
DECLARE
    search_result RECORD;
BEGIN
    -- Perform a sample search to ensure the index works
    FOR search_result IN 
        SELECT applicant_name, position 
        FROM cv_applications 
        WHERE cv_applications_search_vector(applicant_name, position, skills) 
              @@ plainto_tsquery('english', 'engineer')
        LIMIT 1
    LOOP
        RAISE NOTICE 'Search test passed. Found: % - %', search_result.applicant_name, search_result.position;
    END LOOP;
END $$;

-- Test the search function
SELECT 'Testing search_cv_applications function...' as test_step;

DO $$
DECLARE
    result_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO result_count 
    FROM search_cv_applications('software engineer');
    
    RAISE NOTICE 'Search function test passed. Found % results for "software engineer"', result_count;
END $$;

SELECT 'All tests completed successfully!' as final_result;
