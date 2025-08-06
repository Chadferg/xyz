import React, { useState, useEffect } from 'react';
import Modal from '@components/modal/components/00170-Modal'; // Base modal structure
import { useModal } from '@components/modal/hooks/00170-useModal';
// Assuming a utility exists to fetch Supabase data - replace with actual import
// import { getSupabaseData } from '@utils/supabaseClient'; // Placeholder import

// Define styles as JS objects (or import from a shared style file if preferred)
const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px', // Spacing between form elements
};

const labelStyle = {
    fontWeight: 'bold',
    marginBottom: '5px',
};

const selectStyle = {
    padding: '8px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    width: '100%', // Make selects take full width
};

const inputStyle = {
    padding: '8px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    width: 'calc(100% - 18px)', // Adjust width considering padding and border
};


const buttonStyle = {
    padding: '10px 15px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    marginTop: '10px',
    alignSelf: 'flex-start', // Align button to the start
};

const errorStyle = {
    color: 'red',
    marginTop: '10px',
};

const loadingStyle = {
    marginTop: '10px',
    fontStyle: 'italic',
};

const NewModal = ({
    integrationType, // e.g., 'flowise', 'n8n'
    interactionStyle, // 'Input Form' or 'No Input Form'
    flowOrAgentId, // ID for the specific Flowise flow or n8n workflow
    modalTitle, // Title for the modal header
    // Add any other necessary props passed via openModal
    ...otherProps // Capture any additional props
}) => {
    const { closeModal } = useModal();
    const [company, setCompany] = useState('');
    const [project, setProject] = useState('');
    const [contract, setContract] = useState('');
    const [chatId, setChatId] = useState(''); // Assuming chat ID might be needed
    const [companies, setCompanies] = useState([]);
    const [projects, setProjects] = useState([]);
    const [contracts, setContracts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [apiResponse, setApiResponse] = useState(null); // To show success/error message from API

    // Placeholder for fetching data - replace with actual implementation
    // This should ideally use a shared utility function
    const getSupabaseData = async (tableName) => {
        console.log(`Placeholder: Fetching ${tableName}...`);
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 500));
        // Return mock data
        if (tableName === 'companies') return [{ id: 'comp1', name: 'Company A' }, { id: 'comp2', name: 'Company B' }];
        if (tableName === 'projects') return [{ id: 'proj1', name: 'Project X' }, { id: 'proj2', name: 'Project Y' }];
        if (tableName === 'contracts') return [{ id: 'cont1', name: 'Contract 123' }, { id: 'cont2', name: 'Contract 456' }];
        return [];
    };


    useEffect(() => {
        if (interactionStyle === 'Input Form') {
            const fetchData = async () => {
                setIsLoading(true);
                setError(null);
                try {
                    // Fetch dropdown data in parallel
                    const [companiesData, projectsData, contractsData] = await Promise.all([
                        getSupabaseData('companies'), // Replace with actual Supabase call
                        getSupabaseData('projects'),   // Replace with actual Supabase call
                        getSupabaseData('contracts')  // Replace with actual Supabase call
                    ]);
                    setCompanies(companiesData || []);
                    setProjects(projectsData || []);
                    setContracts(contractsData || []);
                } catch (err) {
                    console.error("Error fetching dropdown data:", err);
                    setError("Failed to load form data. Please try again later.");
                    setCompanies([]);
                    setProjects([]);
                    setContracts([]);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchData();
        }
    }, [interactionStyle]); // Dependency array ensures this runs only when style changes

    const handleTrigger = async () => {
        setIsLoading(true);
        setError(null);
        setApiResponse(null); // Clear previous API response
        console.log(`Triggering integration: ${integrationType}, ID: ${flowOrAgentId}`);

        // Construct API endpoint and body based on integration type
        // Use environment variables for base URLs (ensure they are configured)
        const apiEndpoint = integrationType === 'flowise'
            ? `${process.env.REACT_APP_FLOWISE_API_ENDPOINT || 'http://localhost:3001/api/v1/prediction'}/${flowOrAgentId}` // Example with fallback
            : `${process.env.REACT_APP_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook'}/${flowOrAgentId}`; // Example with fallback

        const requestBody = interactionStyle === 'Input Form'
            ? { company, project, contract, chatId, ...otherProps } // Include form data and any other passed props
            : { ...otherProps }; // Include only passed props for 'No Input Form'

        try {
            const response = await fetch(apiEndpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // Add Authorization header if needed, e.g., from environment variables
                    // 'Authorization': `Bearer ${process.env.REACT_APP_INTEGRATION_API_KEY}`
                },
                body: JSON.stringify(requestBody),
            });

            const responseData = await response.json(); // Attempt to parse JSON response

            if (!response.ok) {
                // Handle HTTP errors (e.g., 4xx, 5xx)
                throw new Error(responseData.message || `API request failed with status ${response.status}`);
            }

            // Handle successful response
            console.log("Integration successful:", responseData);
            setApiResponse({ success: true, message: "Integration triggered successfully!", data: responseData });
            // Optionally close modal on success after a delay
            // setTimeout(closeModal, 2000);

        } catch (err) {
            console.error("Integration error:", err);
            setError(`Integration failed: ${err.message}`);
            setApiResponse({ success: false, message: `Integration failed: ${err.message}` });
        } finally {
            setIsLoading(false);
        }
    };

    const renderFormFields = () => (
        <>
            <div>
                <label style={labelStyle} htmlFor="company-select">Company:</label>
                <select id="company-select" style={selectStyle} value={company} onChange={(e) => setCompany(e.target.value)} disabled={isLoading}>
                    <option value="">Select Company...</option>
                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
            <div>
                <label style={labelStyle} htmlFor="project-select">Project:</label>
                <select id="project-select" style={selectStyle} value={project} onChange={(e) => setProject(e.target.value)} disabled={isLoading}>
                    <option value="">Select Project...</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
            </div>
            <div>
                <label style={labelStyle} htmlFor="contract-select">Contract:</label>
                <select id="contract-select" style={selectStyle} value={contract} onChange={(e) => setContract(e.target.value)} disabled={isLoading}>
                    <option value="">Select Contract...</option>
                    {contracts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
            <div>
                <label style={labelStyle} htmlFor="chat-id-input">Chat ID (Optional):</label>
                <input
                    id="chat-id-input"
                    type="text"
                    style={inputStyle}
                    value={chatId}
                    onChange={(e) => setChatId(e.target.value)}
                    placeholder="Enter chat identifier if applicable"
                    disabled={isLoading}
                />
            </div>
        </>
    );

    return (
        <Modal> {/* Use the base Modal component */}
            <h2>{modalTitle || 'Integration Modal'}</h2>
            <div style={formStyle}>
                {interactionStyle === 'Input Form' && renderFormFields()}

                {/* Display loading indicator */}
                {isLoading && <div style={loadingStyle}>Loading...</div>}

                {/* Display errors */}
                {error && <div style={errorStyle}>{error}</div>}

                {/* Display API response message */}
                {apiResponse && (
                    <div style={apiResponse.success ? { color: 'green', marginTop: '10px' } : errorStyle}>
                        {apiResponse.message}
                    </div>
                )}

                {/* Trigger Button */}
                <button
                    style={buttonStyle}
                    onClick={handleTrigger}
                    disabled={isLoading}
                >
                    {interactionStyle === 'Input Form' ? 'Submit' : 'Trigger Integration'}
                </button>
            </div>
        </Modal>
    );
};

export default NewModal;
