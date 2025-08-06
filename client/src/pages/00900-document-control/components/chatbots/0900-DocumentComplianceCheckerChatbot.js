import React, { useEffect, useState } from "react";

const DocumentComplianceCheckerChatbot = ({ document, onLaunch, onClose }) => {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initializeComplianceChecker = async () => {
      console.log("[DocumentComplianceChecker] Fetching config...");
      
      try {
        // Fetch the compliance checker chatbot configuration
        const response = await fetch(`/api/chatbots/00900-document-control/compliance`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const config = await response.json();
        console.log("[DocumentComplianceChecker] Received flow_id:", config.flow_id);
        
        // Log document information
        console.log("[DocumentComplianceChecker] Document object:", document);
        console.log("[DocumentComplianceChecker] Document title:", document?.title || "Unknown");
        
        // Generate document-specific compliance checking prompt
        const documentTitle = document?.title || "the selected document";
        const promptText = `Please check the compliance of the document "${documentTitle}" against relevant standards. I can help you with:

• Regulatory compliance verification (ISO, OSHA, FDA, etc.)
• Industry standard compliance checking
• Legal requirement validation
• Policy adherence verification
• Quality assurance standards review
• Safety regulation compliance
• Environmental compliance assessment
• Data protection and privacy compliance

Please specify which compliance standards or regulations you'd like me to check this document against.`;

        console.log("[DocumentComplianceChecker] Prompt to copy:", promptText);

        // Copy prompt to clipboard with multiple fallback methods
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(promptText);
            console.log("[DocumentComplianceChecker] Prompt copied to clipboard successfully!");
          } else {
            // Fallback for older browsers or non-secure contexts
            const textArea = document.createElement("textarea");
            textArea.value = promptText;
            textArea.style.position = "fixed";
            textArea.style.left = "-999999px";
            textArea.style.top = "-999999px";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            document.execCommand('copy');
            textArea.remove();
            console.log("[DocumentComplianceChecker] Prompt copied to clipboard using fallback method!");
          }
        } catch (clipboardError) {
          console.warn("[DocumentComplianceChecker] Could not copy to clipboard:", clipboardError);
        }

        // Show welcome message
        const welcomeMessage = `Hello! I'm ready to check compliance for "${documentTitle}". 

📋 A helpful prompt has been copied to your clipboard!

Simply paste it into the text box below, or specify which compliance standards you'd like me to verify.`;

        console.log("[DocumentComplianceChecker] Welcome message:", welcomeMessage);

        // Initialize the Flowise chatbot
        console.log("[DocumentComplianceChecker] Initializing Chatbot.init...");
        
        if (window.Chatbot && window.Chatbot.init) {
          window.Chatbot.init({
            chatflowid: config.flow_id,
            chatflowConfig: {
              welcomeMessage: welcomeMessage,
            },
            theme: {
              button: {
                backgroundColor: "#FFA500",
                right: 20,
                bottom: 20,
                size: "medium",
                iconColor: "white",
                autoWindowOpen: true,
              },
              chatWindow: {
                welcomeMessage: welcomeMessage,
                backgroundColor: "#ffffff",
                height: 700,
                width: 400,
                fontSize: 16,
                poweredByTextColor: "#303235",
                botMessage: {
                  backgroundColor: "#fef2f2",
                  textColor: "#303235",
                  showAvatar: true,
                  avatarSrc: "https://raw.githubusercontent.com/zahidkhawaja/langchain-chat-nextjs/main/public/parroticon.png",
                },
                userMessage: {
                  backgroundColor: "#FFE8CC",
                  textColor: "#000000",
                  showAvatar: true,
                  avatarSrc: "/assets/chatbot/50s_enamel_sign_of_an_light_or.jpeg",
                },
                textInput: {
                  placeholder: "Specify compliance standards to check...",
                  backgroundColor: "#ffffff",
                  textColor: "#303235",
                  sendButtonColor: "#FFA500",
                }
              }
            }
          });
          
          console.log("[DocumentComplianceChecker] Chatbot initialized successfully.");
          setIsInitialized(true);
          
          // Call the onLaunch callback to close the modal
          if (onLaunch) {
            onLaunch();
          }
        } else {
          throw new Error("Chatbot library not available");
        }
        
      } catch (error) {
        console.error("[DocumentComplianceChecker] Error launching chatbot:", error);
        
        // Show user-friendly error message
        alert(`Unable to launch Compliance Checker: ${error.message}`);
        
        // Call onClose if there's an error
        if (onClose) {
          onClose();
        }
      }
    };

    // Only initialize if we have a document
    if (document) {
      initializeComplianceChecker();
    }

    // Cleanup function
    return () => {
      // Any cleanup if needed
    };
  }, [document, onLaunch, onClose]);

  // This component doesn't render anything visible
  // It just handles the chatbot initialization
  return null;
};

export default DocumentComplianceCheckerChatbot;
