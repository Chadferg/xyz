import React, { useEffect, useRef, useState } from 'react';

// Function to calculate dimensions
const getChatbotDimensions = () => {
  if (typeof window === 'undefined') {
    return { width: 800, height: 600 };
  }
  const dimensions = {
    width: Math.round(window.innerWidth * 0.9),
    height: Math.round(window.innerHeight * 0.8),
  };
  console.log('📐 [0900-document-control-workspace] Calculated dimensions:', dimensions);
  return dimensions;
};

const WorkspaceChatbot0900 = ({ pageId = "0900-document-control", state = "workspace" }) => {
  const chatbotContainerRef = useRef(null);
  const chatbotInstanceRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [flowiseConfig, setFlowiseConfig] = useState(null);

  useEffect(() => {
    const fetchAndSetConfig = async () => {
      setIsLoading(true);
      setError(null);
      setFlowiseConfig(null);
      console.log('🚀 [' + pageId + '-' + state + '] Starting fetch for chatbot config...');

      try {
        const apiBaseUrl = (typeof window !== 'undefined' && window.location)
            ? `${window.location.protocol}//${window.location.host}`
            : (process.env.REACT_APP_API_BASE_URL || '');
        const apiUrl = apiBaseUrl + '/api/chatbots/' + pageId + '/' + state;
        console.log('📡 [' + pageId + '-' + state + '] Fetching from: ' + apiUrl);

        const response = await fetch(apiUrl);
        if (!response.ok) {
          const errorText = await response.text();
          let detail = errorText;
          try { 
            const errJson = JSON.parse(errorText); 
            detail = errJson.error || errorText; 
          } catch(e) {}
          throw new Error('Failed to fetch chatbot ID (' + response.status + '): ' + detail);
        }
        
        const data = await response.json();
        const chatflowid = data.flow_id;
        const inputPlaceholder = data.input_placeholder;

        if (!chatflowid) {
          throw new Error('Flow ID not found in response for ' + pageId + '/' + state);
        }
        console.log('✅ [' + pageId + '-' + state + '] Received flow_id: ' + chatflowid);

        const dimensions = getChatbotDimensions();
        const apiHost = (typeof window !== 'undefined' && window.location)
            ? `${window.location.protocol}//${window.location.host}`.replace(':3060', ':3000')
            : (process.env.REACT_APP_FLOWISE_HOST || 'http://localhost:3000');
        console.log('🔧 [' + pageId + '-' + state + '] Using Flowise host: ' + apiHost);

        // Construct the config object
        const config = {
          chatflowid: chatflowid,
          apiHost: apiHost,
          theme: {
            button: {
              backgroundColor: "#FFA500",
              right: 10,
              bottom: 10,
              size: "small",
              iconColor: "white",
            },
            chatWindow: {
              backgroundColor: "#ffffff",
              height: dimensions.height,
              width: dimensions.width,
              fontSize: 16,
              poweredByTextColor: "#303235",
              botMessage: {
                backgroundColor: "#f0f0f0",
                textColor: "#303235",
                showAvatar: true,
                avatarSrc: "/assets/chatbot/orange-chatbot-3.png",
              },
              userMessage: {
                backgroundColor: "#FFE8CC",
                textColor: "#000000",
                showAvatar: true,
                avatarSrc: "/assets/chatbot/50s_enamel_sign_of_an_light_or.jpeg",
              },
              textInput: {
                placeholder: inputPlaceholder || "Ask about document control workspace...",
                backgroundColor: "#ffffff",
                textColor: "#303235",
                sendButtonColor: "#FFA500",
              },
              footer: {
                textColor: "#303235",
                text: "",
                company: "",
              },
            },
          }
        };

        setFlowiseConfig(config);
        console.log('⚙️ [' + pageId + '-' + state + '] Flowise config set successfully.');

      } catch (err) {
        console.error('❌ [' + pageId + '-' + state + '] Error fetching/setting chatbot config:', err);
        setError(err.message || "An unknown error occurred while fetching config.");
        setFlowiseConfig(null);
      } finally {
        setIsLoading(false);
        console.log('🏁 [' + pageId + '-' + state + '] Fetch process finished.');
      }
    };

    fetchAndSetConfig();
  }, [pageId, state]);

  // Effect for initialization and cleanup based on fetched config
  useEffect(() => {
    if (!flowiseConfig) return;

    const initChatbot = () => {
      console.log('🚀 [' + pageId + '-' + state + '] Initializing Flowise embed...');
      try {
        if (window.Chatbot && typeof window.Chatbot.init === 'function') {
          chatbotInstanceRef.current = window.Chatbot.init(flowiseConfig);
          console.log('✅ [' + pageId + '-' + state + '] Chatbot initialized successfully.');
        } else {
          console.error('❌ [' + pageId + '-' + state + '] Chatbot.init is not a function or Chatbot is undefined.');
          setError("Chatbot library failed to load.");
        }
      } catch (error) {
        console.error('❌ [' + pageId + '-' + state + '] Error initializing Chatbot:', error);
        setError("Failed to initialize chatbot component.");
      }
    };

    const timerId = setTimeout(initChatbot, 100);

    // Resize Handler Logic
    const handleResize = () => {
      if (chatbotInstanceRef.current?.updateConfig) {
        const dimensions = getChatbotDimensions();
        try {
          chatbotInstanceRef.current.updateConfig({
            theme: { 
              chatWindow: { 
                height: dimensions.height, 
                width: dimensions.width 
              } 
            }
          });
          console.log('🔄 [' + pageId + '-' + state + '] Updated chat window dimensions on resize.');
        } catch (error) {
          console.error('❌ [' + pageId + '-' + state + '] Error updating dimensions:', error);
        }
      }
    };

    window.addEventListener('resize', handleResize);

    // Cleanup function
    return () => {
      if (timerId) clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);
      console.log('🧹 [' + pageId + '-' + state + '] Removed resize listener.');
    };
  }, [flowiseConfig, pageId, state]);

  // Separate useEffect for destroy
  useEffect(() => {
    return () => {
      if (chatbotInstanceRef.current?.destroy) {
        console.log('🧹 [' + pageId + '-' + state + '] Destroying chatbot instance...');
        try {
          chatbotInstanceRef.current.destroy();
          chatbotInstanceRef.current = null;
          console.log('✅ [' + pageId + '-' + state + '] Chatbot instance destroyed.');
        } catch (destroyError) {
          console.error('❌ [' + pageId + '-' + state + '] Error destroying chatbot instance:', destroyError);
        }
      }
    };
  }, [pageId, state]);

  // Render loading/error state or the container
  if (isLoading) return null;
  if (error) return (
    <p style={{ color: 'red', padding: '10px', border: '1px solid red' }}>
      Error loading chatbot: {error}
    </p>
  );

  return (
    <div 
      ref={chatbotContainerRef}
      id={`chatbot-container-${pageId}-${state}`}
      style={{ width: '100%', height: '100%' }}
    />
  );
};

export default WorkspaceChatbot0900;
