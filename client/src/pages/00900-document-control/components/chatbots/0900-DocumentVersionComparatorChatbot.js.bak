import React, { useEffect, useRef } from 'react';

/**
 * A non-visual controller component to launch the Flowise chatbot as a full-page overlay.
 * It fetches the configuration, initializes the chatbot, and then calls `onLaunch`
 * to signal that its work is done.
 */
const DocumentVersionComparatorChatbot = ({ document, onLaunch, onClose }) => {
  const chatbotInstanceRef = useRef(null);

  useEffect(() => {
    const fetchAndLaunch = async () => {
      console.log('🚀 [DocumentVersionComparator] Fetching config...');
      try {
        // Use relative URL to leverage webpack dev server proxy
        const response = await fetch(`/api/chatbots/00900-document-control/compare`);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch chatbot ID: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        const chatflowid = data.flow_id;

        if (!chatflowid) {
          throw new Error('Flow ID not found for document version comparator');
        }
        console.log('🔧 [DocumentVersionComparator] Received flow_id:', chatflowid);

        // Debug the document object
        console.log('🔍 [DocumentVersionComparator] Document object:', document);
        console.log('🔍 [DocumentVersionComparator] Document title:', document?.title);
        
        const documentTitle = document?.title || document?.name || 'the selected document';
        
        const promptToCopy = `Please compare different versions of the document "${documentTitle}". I can help you with:

• Side-by-side version comparison
• Highlighting changes between versions
• Tracking additions, deletions, and modifications
• Identifying formatting changes
• Summarizing key differences
• Version history analysis
• Change impact assessment

Please provide the versions you'd like me to compare, or specify what type of comparison analysis you need.`;

        console.log('📋 [DocumentVersionComparator] Prompt to copy:', promptToCopy);

        // Attempt to copy the prompt to the clipboard with better error handling
        let clipboardSuccess = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(promptToCopy);
            console.log('📋 [DocumentVersionComparator] Prompt copied to clipboard successfully!');
            clipboardSuccess = true;
          } else {
            console.warn('⚠️ [DocumentVersionComparator] Clipboard API not available.');
          }
        } catch (err) {
          console.error('❌ [DocumentVersionComparator] Failed to copy prompt to clipboard:', err);
          // Fallback: try the older execCommand method
          try {
            const textArea = document.createElement('textarea');
            textArea.value = promptToCopy;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            console.log('📋 [DocumentVersionComparator] Prompt copied using fallback method!');
            clipboardSuccess = true;
          } catch (fallbackErr) {
            console.error('❌ [DocumentVersionComparator] Fallback copy method also failed:', fallbackErr);
          }
        }

        const welcomeMessage = clipboardSuccess 
          ? `Hello! I'm ready to compare versions of "${documentTitle}". 

📋 A helpful prompt has been copied to your clipboard!

Simply paste it into the text box below and specify which versions you'd like me to compare.`
          : `Hello! I'm ready to compare versions of "${documentTitle}". 

Please use this prompt for version comparison:

${promptToCopy}

Copy the prompt above and paste it into the text box below, then specify which versions to compare!`;

        console.log('💬 [DocumentVersionComparator] Welcome message:', welcomeMessage);

        const config = {
          chatflowid,
          theme: {
            chatWindow: {
              welcomeMessage,
              backgroundColor: "#ffffff",
              fontSize: 16,
              botMessage: {
                backgroundColor: "#f0f0f0",
                textColor: "#303235",
                showAvatar: true,
                avatarSrc: "/assets/chatbot/orange-chatbot-3.png", // Consistent avatar
              },
              userMessage: {
                backgroundColor: "#FFE8CC", // Consistent orange user message background
                textColor: "#000000",
                showAvatar: true,
                avatarSrc: "/assets/chatbot/50s_enamel_sign_of_an_light_or.jpeg", // Consistent avatar
              },
              textInput: {
                placeholder: "Specify versions to compare...",
                backgroundColor: "#ffffff",
                textColor: "#303235",
                sendButtonColor: "#FFA500", // Consistent orange send button
                showInput: true,
              },
            },
            button: {
                backgroundColor: "#FFA500", // Consistent orange button
                right: 10,
                bottom: 10,
                size: "small",
                iconColor: "white",
                autoWindowOpen: true,
            }
          },
        };

        console.log('🚀 [DocumentVersionComparator] Initializing Chatbot.init...');
        
        if (window.Chatbot && window.Chatbot.init) {
          chatbotInstanceRef.current = window.Chatbot.init(config);
          console.log('✅ [DocumentVersionComparator] Chatbot initialized successfully.');

          // Clear any previous chat history to start fresh
          setTimeout(() => {
            if (chatbotInstanceRef.current) {
              console.log('🧹 [DocumentVersionComparator] Attempting to clear chat history...');
              
              if (typeof chatbotInstanceRef.current.clearHistory === 'function') {
                chatbotInstanceRef.current.clearHistory();
                console.log('✅ [DocumentVersionComparator] Chat history cleared with clearHistory()');
              } else if (typeof chatbotInstanceRef.current.reset === 'function') {
                chatbotInstanceRef.current.reset();
                console.log('✅ [DocumentVersionComparator] Chat history cleared with reset()');
              } else if (typeof chatbotInstanceRef.current.clear === 'function') {
                chatbotInstanceRef.current.clear();
                console.log('✅ [DocumentVersionComparator] Chat history cleared with clear()');
              } else {
                console.log('⚠️ [DocumentVersionComparator] No clear history method found');
                console.log('Available methods:', Object.keys(chatbotInstanceRef.current || {}));
              }
            }
          }, 500);

          // Explicitly open the chat window
          if (chatbotInstanceRef.current && typeof chatbotInstanceRef.current.openChatWindow === 'function') {
            console.log('🚀 [DocumentVersionComparator] Opening chat window...');
            chatbotInstanceRef.current.openChatWindow();
          }

          // Signal that the launch is complete
          if (onLaunch) {
            onLaunch();
          }
        } else {
          throw new Error("Chatbot library not available");
        }

      } catch (error) {
        console.error("[DocumentVersionComparator] Error launching chatbot:", error);
        
        // Show user-friendly error message
        alert(`Unable to launch Document Version Comparator: ${error.message}`);
        
        // Call onClose if there's an error
        if (onClose) {
          onClose();
        }
      }
    };

    if (document) {
      fetchAndLaunch();
    }

    // Cleanup effect
    return () => {
      if (chatbotInstanceRef.current && typeof chatbotInstanceRef.current.destroy === 'function') {
        console.log('🧹 [DocumentVersionComparator] Destroying chatbot instance...');
        chatbotInstanceRef.current.destroy();
        chatbotInstanceRef.current = null;
      }
    };
  }, [document, onLaunch, onClose]);

  return null;
};

export default DocumentVersionComparatorChatbot;
