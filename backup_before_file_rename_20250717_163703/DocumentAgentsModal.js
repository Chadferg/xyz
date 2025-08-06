import React, { useState } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal";
import {
  Typography,
  Box,
  Grid,
  Paper,
  Chip,
  Button,
} from "@mui/material";
import DocumentSummaryAgentChatbot from "../../../00900-document-control/components/chatbots/0900-DocumentSummaryAgentChatbot.js";
import DocumentContentAnalyzerChatbot from "../../../00900-document-control/components/chatbots/0900-DocumentContentAnalyzerChatbot.js";
import DocumentQaAgentChatbot from "../../../00900-document-control/components/chatbots/0900-DocumentQaAgentChatbot.js";
import DocumentTranslatorChatbot from "../../../00900-document-control/components/chatbots/0900-DocumentTranslatorChatbot.js";
import DocumentVersionComparatorChatbot from "../../../00900-document-control/components/chatbots/0900-DocumentVersionComparatorChatbot.js";
import DocumentComplianceCheckerChatbot from "../../../00900-document-control/components/chatbots/0900-DocumentComplianceCheckerChatbot.js";

// Using text symbols instead of @mui/icons-material
const AIIcon = () => "🤖";
const SummarizeIcon = () => "📝";
const QuestionIcon = () => "❓";
const AnalyzeIcon = () => "🔍";
const TranslateIcon = () => "🌐";
const CompareIcon = () => "⚖️";
const ComplianceIcon = () => "🛡️";

const DocumentAgentsModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const [selectedAgent, setSelectedAgent] = useState(null);
  const selectedDocument = modalProps?.document || null;

  const agents = [
    {
      id: "summarize",
      title: "Document Summarizer",
      description: "Generate a concise summary of the document content",
      icon: <SummarizeIcon />,
      color: "primary",
      requiresInput: false,
      pageId: "0435-contracts-post-award",
      state: "summarize",
    },
    {
      id: "qa",
      title: "Q&A Assistant",
      description: "Ask questions about the document content",
      icon: <QuestionIcon />,
      color: "secondary",
      requiresInput: true,
      inputPlaceholder: "Ask a question about this document...",
      pageId: "0435-contracts-post-award",
      state: "qa",
    },
    {
      id: "analyze",
      title: "Content Analyzer",
      description: "Analyze document structure, key points, and insights",
      icon: <AnalyzeIcon />,
      color: "info",
      requiresInput: false,
      pageId: "0435-contracts-post-award",
      state: "analyze",
    },
    {
      id: "translate",
      title: "Document Translator",
      description: "Translate document content to different languages",
      icon: <TranslateIcon />,
      color: "success",
      requiresInput: true,
      inputPlaceholder:
        "Enter target language (e.g., Spanish, French, German)...",
      pageId: "0435-contracts-post-award",
      state: "translate",
    },
    {
      id: "compare",
      title: "Version Comparator",
      description: "Compare this document with previous versions",
      icon: <CompareIcon />,
      color: "warning",
      requiresInput: false,
      pageId: "0435-contracts-post-award",
      state: "compare",
    },
    {
      id: "compliance",
      title: "Compliance Checker",
      description: "Check document against compliance standards",
      icon: <ComplianceIcon />,
      color: "error",
      requiresInput: false,
      pageId: "0435-contracts-post-award",
      state: "compliance",
    },
  ];

  const handleAgentSelect = (agent) => {
    console.log("[DocumentAgentsModal] handleAgentSelect called with agent:", agent);
    console.log("[DocumentAgentsModal] selectedDocument:", selectedDocument);
    console.log("[DocumentAgentsModal] modalProps?.document:", modalProps?.document);
    
    const targetDocument = selectedDocument || modalProps?.document;
    console.log("[DocumentAgentsModal] targetDocument:", targetDocument);
    
    if (!targetDocument) {
      console.warn("[DocumentAgentsModal] No document selected - showing warning");
      alert("Please select a document first before using AI tools.");
      return;
    }
    
    console.log("[DocumentAgentsModal] Document found, proceeding with agent:", agent.id);
    if (["summarize", "analyze", "qa", "translate", "compare", "compliance"].includes(agent.id)) {
      console.log("[DocumentAgentsModal] Launching chatbot for document:", targetDocument);
      setSelectedAgent(agent); // Set the agent to trigger the chatbot launch
    } else {
      // Handle other agents
      console.log("[DocumentAgentsModal] Other agent selected:", agent.id);
      alert(`${agent.title} functionality coming soon!`);
    }
  };

  const handleChatbotLaunch = () => {
    console.log("[DocumentAgentsModal] Chatbot launched, closing modal.");
    closeModal(); // Close the modal once the chatbot is launched
  };

  return (
    <Modal onClose={closeModal}>
      <Box sx={{ minWidth: 600, maxWidth: 800 }}>
        {/* Header */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
          <AIIcon color="primary" />
          <Typography variant="h6" component="span">
            AI Document Tools
          </Typography>
          {selectedDocument && (
            <Chip
              label={selectedDocument.title}
              size="small"
              variant="outlined"
              sx={{ ml: 2 }}
            />
          )}
        </Box>

        {/* Instructions */}
        <Typography variant="body1" color="text.secondary" paragraph>
          Select an AI tool to analyze or process your document:
        </Typography>

        {/* AI Tools Grid */}
        <Grid container spacing={2}>
          {agents.map((agent) => {
            const isDisabled = !selectedDocument && !modalProps?.document;
            return (
              <Grid item xs={12} md={6} key={agent.id}>
                <Paper
                  sx={{
                    p: 2,
                    cursor: isDisabled ? "not-allowed" : "pointer",
                    transition: "all 0.2s",
                    opacity: isDisabled ? 0.5 : 1,
                    position: "relative",
                    zIndex: 10,
                    pointerEvents: "auto",
                    "&:hover": !isDisabled ? {
                      elevation: 4,
                      transform: "translateY(-2px)",
                    } : {},
                  }}
                  onClick={(e) => {
                    console.log("[DocumentAgentsModal] Paper clicked!", agent.id);
                    e.stopPropagation();
                    if (!isDisabled) {
                      handleAgentSelect(agent);
                    }
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                    <Box sx={{ color: `${agent.color}.main`, mt: 0.5 }}>
                      {agent.icon}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" gutterBottom>
                        {agent.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {agent.description}
                        {isDisabled && " (Select a document first)"}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>

        {/* Close Button */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          <Button 
            onClick={(e) => {
              console.log("[DocumentAgentsModal] Close button clicked");
              e.stopPropagation();
              console.log("[DocumentAgentsModal] Calling closeModal");
              closeModal();
            }} 
            variant="outlined"
            sx={{ 
              zIndex: 1000,
              position: 'relative',
              pointerEvents: 'auto'
            }}
          >
            Close
          </Button>
        </Box>
        
        {/* This will render the non-visual chatbot controller when an agent is selected */}
        {selectedAgent && selectedAgent.id === 'summarize' && (
          <DocumentSummaryAgentChatbot
            document={selectedDocument || modalProps?.document}
            onLaunch={handleChatbotLaunch}
            onClose={closeModal}
          />
        )}
        {selectedAgent && selectedAgent.id === 'analyze' && (
          <DocumentContentAnalyzerChatbot
            document={selectedDocument || modalProps?.document}
            onLaunch={handleChatbotLaunch}
            onClose={closeModal}
          />
        )}
        {selectedAgent && selectedAgent.id === 'qa' && (
          <DocumentQaAgentChatbot
            document={selectedDocument || modalProps?.document}
            onLaunch={handleChatbotLaunch}
            onClose={closeModal}
          />
        )}
        {selectedAgent && selectedAgent.id === 'translate' && (
          <DocumentTranslatorChatbot
            document={selectedDocument || modalProps?.document}
            onLaunch={handleChatbotLaunch}
            onClose={closeModal}
          />
        )}
        {selectedAgent && selectedAgent.id === 'compare' && (
          <DocumentVersionComparatorChatbot
            document={selectedDocument || modalProps?.document}
            onLaunch={handleChatbotLaunch}
            onClose={closeModal}
          />
        )}
        {selectedAgent && selectedAgent.id === 'compliance' && (
          <DocumentComplianceCheckerChatbot
            document={selectedDocument || modalProps?.document}
            onLaunch={handleChatbotLaunch}
            onClose={closeModal}
          />
        )}
      </Box>
    </Modal>
  );
};

export default DocumentAgentsModal;
