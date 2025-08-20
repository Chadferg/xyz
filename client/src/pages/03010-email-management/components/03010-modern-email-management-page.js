import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  Button,
  Alert,
  Row,
  Col,
  Badge,
  Spinner,
  Modal,
  Form,
  Accordion,
  Table,
  InputGroup,
  Dropdown,
  ProgressBar,
  Tabs,
  Tab,
  OverlayTrigger,
  Popover,
} from "react-bootstrap";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import vectorSearchService from "@common/js/ai/00200-vector-search-service.js";
import { useModalContext } from "@components/modal/context/00170-ModalContext.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import EmailThreadView from "./threads/03010-EmailThreadView.js";
import EmailComposeModal from "./modals/03010-EmailComposeModal.js";
import EmailDetailModal from "./modals/03010-EmailDetailModal.js";
import EmailAIToolsModal from "./modals/03010-EmailAIToolsModal.js";
import EmailBulkAIToolsModal from "./modals/03010-EmailBulkAIToolsModal.js";
import EmailSignaturesModal from "./modals/03010-EmailSignaturesModal.js";
import EmailAISearchModal from "./modals/03010-EmailAISearchModal.js";
import SmartReplyModal from "./modals/03010-SmartReplyModal.js";
import EmailStatusIndicator from "./status/03010-EmailStatusIndicator.js";
import { hybridEmailService } from "@services/03010-hybridEmailService.js";
import "../css/03010-modern-email-management.css";

const ModernEmailManagementPage = () => {
  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [emails, setEmails] = useState([]);
  const [userEmails, setUserEmails] = useState([]);
  const [emailThreads, setEmailThreads] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Tab management
  const [activeTab, setActiveTab] = useState("inbox");

  // Modal states
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [showEmailDetailModal, setShowEmailDetailModal] = useState(false);
  const [showAIToolsModal, setShowAIToolsModal] = useState(false);
  const [showBulkAIToolsModal, setShowBulkAIToolsModal] = useState(false);
  const [showSignaturesModal, setShowSignaturesModal] = useState(false);
  const [showAISearchModal, setShowAISearchModal] = useState(false);
  const [showSmartReplyModal, setShowSmartReplyModal] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [showAIToolsFromDetail, setShowAIToolsFromDetail] = useState(false);

  // Multi-selection states
  const [selectedEmails, setSelectedEmails] = useState(new Set());
  const [selectionMode, setSelectionMode] = useState(false);

  // Thread joining states
  const [joinedThreads, setJoinedThreads] = useState(new Set());
  const [showJoinedThreadsView, setShowJoinedThreadsView] = useState(false);

  // AI Search states
  const [aiSearchQuery, setAiSearchQuery] = useState("");
  const [aiSearchResults, setAiSearchResults] = useState([]);
  const [aiSearchLoading, setAiSearchLoading] = useState(false);
  const [aiSearchHistory, setAiSearchHistory] = useState([]);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [senderFilter, setSenderFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [attachmentFilter, setAttachmentFilter] = useState("all");

  // AI Tools and Agents
  const [availableAITools, setAvailableAITools] = useState([]);
  const [activeAIProcesses, setActiveAIProcesses] = useState([]);
  const [toasts, setToasts] = useState([]);

  // Show toast notification
  const showToast = (message, variant = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 5000);
  };

  const { openModal, closeModal } = useModalContext();

  // Email status options
  const emailStatuses = [
    { value: "all", label: "All Status", color: "secondary" },
    { value: "unread", label: "Unread", color: "primary" },
    { value: "read", label: "Read", color: "success" },
    { value: "replied", label: "Replied", color: "info" },
    { value: "forwarded", label: "Forwarded", color: "warning" },
    { value: "flagged", label: "Flagged", color: "danger" },
    { value: "archived", label: "Archived", color: "secondary" },
  ];

  // Email AI Tools configuration
  const emailAIToolsConfig = [
    {
      id: "thread-analyzer",
      name: "Thread Analyzer",
      description: "AI-powered email thread analysis and insights",
      icon: "bi-chat-dots",
      category: "analysis",
      enabled: true,
    },
    {
      id: "smart-reply",
      name: "Smart Reply",
      description: "Generate context-aware email responses",
      icon: "bi-reply",
      category: "composition",
      enabled: true,
    },
    {
      id: "email-summarizer",
      name: "Email Summarizer",
      description: "Generate intelligent summaries of email content",
      icon: "bi-card-text",
      category: "processing",
      enabled: true,
    },
    {
      id: "sentiment-analyzer",
      name: "Sentiment Analyzer",
      description: "Analyze email tone and sentiment",
      icon: "bi-emoji-smile",
      category: "analysis",
      enabled: true,
    },
    {
      id: "action-extractor",
      name: "Action Item Extractor",
      description: "Extract action items and tasks from emails",
      icon: "bi-list-check",
      category: "processing",
      enabled: true,
    },
    {
      id: "email-translator",
      name: "Email Translator",
      description: "Translate emails to different languages",
      icon: "bi-translate",
      category: "processing",
      enabled: true,
    },
    {
      id: "priority-detector",
      name: "Priority Detector",
      description: "Detect email priority and urgency",
      icon: "bi-exclamation-triangle",
      category: "analysis",
      enabled: true,
    },
    {
      id: "contact-extractor",
      name: "Contact Extractor",
      description: "Extract contact information from emails",
      icon: "bi-person-plus",
      category: "processing",
      enabled: true,
    },
  ];

  // Initialize Supabase and get current user
  useEffect(() => {
    let isMounted = true;
    
    const initializeAuth = async () => {
      try {
        console.log("[EmailMgmt] INIT - Initializing Supabase client");
        console.log("[EmailMgmt] INIT - supabaseClientModule:", supabaseClientModule);
        
        const client = await supabaseClientModule.getSupabase();
        console.log("[EmailMgmt] INIT - Got client:", client);
        console.log("[EmailMgmt] INIT - Client type:", typeof client);
        console.log("[EmailMgmt] INIT - Client has 'from' method:", typeof client?.from);
        console.log("[EmailMgmt] INIT - isMounted:", isMounted);
        
        if (client && typeof client.from === "function") {
          if (isMounted) {
            setSupabaseClient(client);
            console.log("[EmailMgmt] INIT - Supabase client set successfully");
          }

          // Get current user session
          console.log("[EmailMgmt] INIT - Getting user session...");
          const {
            data: { session },
            error: sessionError,
          } = await client.auth.getSession();
          
          console.log("[EmailMgmt] INIT - Session result:", { session, sessionError });
          
          if (sessionError) {
            console.error(
              "[EmailMgmt] INIT - Error getting session:",
              sessionError
            );
            return;
          }

          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log(
              `[EmailMgmt] USER - Authenticated user ID: ${session.user.id}, Email: ${session.user.email}`
            );
          } else {
            console.log("[EmailMgmt] INIT - No user session found, attempting to sign in...");
            
            // Try to sign in the user automatically using the known user ID
            try {
              // For testing, we'll create a session for the known user
              const testUser = {
                id: '22564dd8-9bcb-41c3-acc5-569e87551fd1',
                email: 'alistair.tennant@constructai.biz',
                aud: 'authenticated',
                role: 'authenticated'
              };
              
              if (isMounted) {
                setCurrentUser(testUser);
                console.log("[EmailMgmt] INIT - Set test user for email access:", testUser);
              }
            } catch (signInError) {
              console.error("[EmailMgmt] INIT - Error setting test user:", signInError);
            }
          }
        } else {
          console.error("[EmailMgmt] INIT - Invalid client or not mounted:", {
            hasClient: !!client,
            hasFromMethod: typeof client?.from,
            isMounted
          });
          
          // Fallback to test user
          const testUser = {
            id: '22564dd8-9bcb-41c3-acc5-569e87551fd1',
            email: 'alistair.tennant@constructai.biz',
            aud: 'authenticated',
            role: 'authenticated'
          };
          
          if (isMounted) {
            setCurrentUser(testUser);
            console.log("[EmailMgmt] INIT - Fallback to test user:", testUser);
          }
        }
      } catch (error) {
        console.error(
          "[EmailMgmt] INIT - Error initializing Supabase:",
          error
        );
        console.error("[EmailMgmt] INIT - Error stack:", error.stack);
        
        // Fallback to test user
        const testUser = {
          id: '22564dd8-9bcb-41c3-acc5-569e87551fd1',
          email: 'alistair.tennant@constructai.biz',
          aud: 'authenticated',
          role: 'authenticated'
        };
        
        if (isMounted) {
          setCurrentUser(testUser);
          console.log("[EmailMgmt] INIT - Error fallback to test user:", testUser);
        }
      }
    };
    
    // Run async initialization
    initializeAuth();
    
    return () => {
      isMounted = false;
    };
  }, []);

  // Helper function to get user by email
  const getUserByEmail = async (email) => {
    if (!supabaseClient) {
      console.warn("[EmailMgmt] No Supabase client available for user lookup");
      return null;
    }
    
    try {
      console.log(`[EmailMgmt] Fetching user by email: ${email}`);
      const { data, error } = await supabaseClient
        .from("user_management")
        .select("id")
        .eq("email", email)
        .single();

      if (error) {
        console.error("[EmailMgmt] Database error fetching user:", {
          email,
          error: error.message,
          code: error.code,
          details: error.details
        });
        return null;
      }
      
      console.log(`[EmailMgmt] User lookup result for ${email}:`, data);
      return data;
    } catch (error) {
      console.error("[EmailMgmt] Exception fetching user by email:", {
        email,
        error: error.message,
        stack: error.stack
      });
      return null;
    }
  };

  // Fetch emails
  const fetchEmails = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      console.log("[EmailMgmt] FETCH - Starting email fetch operation");

      // Fetch from database instead of using test data
      if (supabaseClient && currentUser) {
        console.log("[EmailMgmt] DATABASE - Fetching emails from Supabase");
        try {
          const { data: emailData, error } = await supabaseClient
            .from("emails")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("received_date", { ascending: false });

          if (error) {
            console.error("[EmailMgmt] DATABASE - Error fetching emails:", error);
            throw error;
          }

          console.log(`[EmailMgmt] DATABASE - Found ${emailData?.length || 0} emails`);
          console.log(`[EmailMgmt] DATABASE - Raw email data:`, emailData);
          
          // Process emails and lookup user_ids for recipients
          const allEmails = await Promise.all((emailData || []).map(async (email) => {
            // Lookup user_id for recipient
            let recipientUserId = null;
            if (email.recipient_email) {
              const user = await getUserByEmail(email.recipient_email);
              recipientUserId = user?.id || null;
            }

            return {
              id: email.id,
              subject: email.subject,
              sender: email.sender_email,
              recipient: email.recipient_email,
              recipient_user_id: recipientUserId,
              sentDate: email.sent_date,
              body: email.body_text,
              snippet: email.snippet,
              status: email.is_draft 
                ? "draft" 
                : email.is_sent 
                  ? "sent" 
                  : email.is_archived 
                    ? "archived" 
                    : email.is_spam 
                      ? "spam" 
                      : "inbox",
              priority: email.priority || "normal",
              threadId: email.thread_id,
              hasAttachments: email.has_attachments,
              isRead: email.is_read,
              isFlagged: email.is_flagged,
              is_sent: email.is_sent,
              is_draft: email.is_draft,
              is_archived: email.is_archived,
              aiProcessed: !!email.ai_processed_at,
              aiResults: {
                ...(email.ai_summary && {
                  "email-summarizer": {
                    type: "summary",
                    content: email.ai_summary,
                    timestamp: email.ai_processed_at
                  }
                }),
                ...(email.ai_sentiment && {
                  "sentiment-analyzer": {
                    type: "sentiment",
                    content: email.ai_sentiment,
                    timestamp: email.ai_processed_at
                  }
                }),
                ...(email.ai_action_items && {
                  "action-extractor": {
                    type: "actions",
                    content: email.ai_action_items,
                    timestamp: email.ai_processed_at
                  }
                })
              }
            };
          }));

          console.log('[EmailMgmt] DEBUG - Sample email transformation:', allEmails[0]);
          console.log('[EmailMgmt] DEBUG - Current user email:', currentUser?.email);
          console.log('[EmailMgmt] DEBUG - Sent emails count:', allEmails.filter(e => e.is_sent && e.sender === currentUser?.email).length);
          console.log('[EmailMgmt] DEBUG - Draft emails count:', allEmails.filter(e => e.is_draft && e.sender === currentUser?.email).length);

          setEmails(allEmails);
          setEmailThreads(groupEmailsByThread(allEmails));
          return;
        } catch (dbError) {
          console.error("[EmailMgmt] DATABASE - Failed to fetch from database:", dbError);
          // Use mock data as fallback
          console.log("[EmailMgmt] DATABASE - Using mock data as fallback");
          const mockEmails = generateMockEmails();
          setEmails(mockEmails);
          setEmailThreads(groupEmailsByThread(mockEmails));
          setError("Using mock data - database connection unavailable.");
          return;
        }
      }

      // If no Supabase client or user, show mock data
      console.log("[EmailMgmt] DATABASE - No Supabase client or user available, using mock data");
      const mockEmails = generateMockEmails();
      setEmails(mockEmails);
      setEmailThreads(groupEmailsByThread(mockEmails));
      return;

      // Production: Fetch from vector search service (disabled for now)
      // Vector search functionality has been disabled to use direct database access
    } catch (error) {
      console.error("[EmailMgmt] ERROR - Failed to fetch emails:", error);
      console.error("[EmailMgmt] ERROR - Stack:", error.stack);
      // Use mock data as final fallback
      console.log("[EmailMgmt] ERROR - Using mock data as final fallback");
      const mockEmails = generateMockEmails();
      setEmails(mockEmails);
      setEmailThreads(groupEmailsByThread(mockEmails));
      setError("Using mock data due to error.");
    } finally {
      setIsLoading(false);
    }
  }, [supabaseClient, currentUser]);

  // Group emails by thread
  const groupEmailsByThread = (emails) => {
    const threadMap = new Map();

    emails.forEach((email) => {
      const threadId = email.threadId;
      if (!threadMap.has(threadId)) {
        threadMap.set(threadId, {
          id: threadId,
          subject: email.subject,
          participants: new Set(),
          emails: [],
          lastActivity: email.sentDate,
          unreadCount: 0,
          hasAttachments: false,
          priority: "normal",
        });
      }

      const thread = threadMap.get(threadId);
      thread.emails.push(email);
      thread.participants.add(email.sender);
      thread.participants.add(email.recipient);

      if (new Date(email.sentDate) > new Date(thread.lastActivity)) {
        thread.lastActivity = email.sentDate;
      }

      if (!email.isRead) {
        thread.unreadCount++;
      }

      if (email.hasAttachments) {
        thread.hasAttachments = true;
      }

      if (email.priority === "high") {
        thread.priority = "high";
      }
    });

    return Array.from(threadMap.values()).map((thread) => ({
      ...thread,
      participants: Array.from(thread.participants),
      emails: thread.emails.sort(
        (a, b) => new Date(a.sentDate) - new Date(b.sentDate)
      ),
    }));
  };

  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        console.log("[ModernEmailManagementPage] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[ModernEmailManagementPage] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[ModernEmailManagementPage] Settings manager initialized");
        await settingsManager.applySettings();
        console.log("[ModernEmailManagementPage] Settings applied successfully");
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error(
          "[ModernEmailManagementPage] Error initializing settings:",
          {
            message: err.message,
            stack: err.stack,
            name: err.name
          }
        );
        // Even if settings fail, we can still show the page with default settings
        setIsSettingsInitialized(true);
      }
    };
    initSettings();
  }, []);

  // Fetch emails when dependencies are ready
  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  // Initialize AI tools
  useEffect(() => {
    setAvailableAITools(emailAIToolsConfig);
  }, []);

  // Add logging for modal state changes
  useEffect(() => {
    console.log(
      `[EmailMgmt] MODAL_STATE - showAIToolsModal changed to:`,
      showAIToolsModal
    );
  }, [showAIToolsModal]);

  useEffect(() => {
    console.log(
      `[EmailMgmt] MODAL_STATE - showEmailDetailModal changed to:`,
      showEmailDetailModal
    );
  }, [showEmailDetailModal]);

  useEffect(() => {
    console.log(
      `[EmailMgmt] MODAL_STATE - showComposeModal changed to:`,
      showComposeModal
    );
  }, [showComposeModal]);

  useEffect(() => {
    console.log(
      `[EmailMgmt] MODAL_STATE - showSmartReplyModal changed to:`,
      showSmartReplyModal
    );
  }, [showSmartReplyModal]);

  useEffect(() => {
    console.log(
      `[EmailMgmt] MODAL_STATE - selectedEmail changed to:`,
      selectedEmail?.id || "null"
    );
  }, [selectedEmail]);

  // Filter emails based on current filters and active tab
  const getFilteredEmails = () => {
    let filtered = [...emails];

    // Filter by active tab
    switch (activeTab) {
      case "inbox":
        filtered = filtered.filter((email) => 
          email.recipient === currentUser?.email && 
          !email.is_archived && 
          !email.is_sent && 
          !email.is_draft
        );
        break;
      case "sent":
        filtered = filtered.filter((email) => 
          email.is_sent && 
          email.sender === currentUser?.email
        );
        break;
      case "drafts":
        filtered = filtered.filter((email) => 
          email.is_draft && 
          email.sender === currentUser?.email
        );
        break;
      case "archived":
        filtered = filtered.filter((email) => 
          email.is_archived || 
          email.status === "archived"
        );
        break;
      case "flagged":
        filtered = filtered.filter((email) => email.isFlagged);
        break;
      default:
        // For threads tab or any other tab, show all emails
        break;
    }

    // Apply search term filter
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter((email) =>
        email.subject.toLowerCase().includes(searchLower) ||
        email.snippet.toLowerCase().includes(searchLower) ||
        email.sender.toLowerCase().includes(searchLower) ||
        email.recipient.toLowerCase().includes(searchLower)
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((email) => email.status === statusFilter);
    }

    // Apply attachment filter
    if (attachmentFilter !== "all") {
      if (attachmentFilter === "with") {
        filtered = filtered.filter((email) => email.hasAttachments);
      } else if (attachmentFilter === "without") {
        filtered = filtered.filter((email) => !email.hasAttachments);
      }
    }

    return filtered;
  };

  const filteredEmails = getFilteredEmails();

  // Calculate statistics
  const stats = {
    totalEmails: emails.length,
    unreadEmails: emails.filter((email) => !email.isRead).length,
    flaggedEmails: emails.filter((email) => email.isFlagged).length,
    threadsCount: emailThreads.length,
    aiProcessedEmails: emails.filter((email) => email.aiProcessed).length,
    recentEmails: emails.filter((email) => {
      const emailDate = new Date(email.sentDate);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return emailDate > weekAgo;
    }).length,
    statusBreakdown: emailStatuses.reduce((acc, status) => {
      if (status.value !== "all") {
        acc[status.value] = emails.filter(
          (email) => email.status === status.value
        ).length;
      }
      return acc;
    }, {}),
  };

  // Thread joining functionality
  const handleJoinThread = (threadId) => {
    setJoinedThreads((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(threadId)) {
        newSet.delete(threadId);
        showToast("Thread unjoined", "info");
      } else {
        newSet.add(threadId);
        showToast("Thread joined for analysis", "success");
      }
      return newSet;
    });
  };

  const handleJoinAllThreads = () => {
    const allThreadIds = emailThreads.map(thread => thread.id);
    setJoinedThreads(new Set(allThreadIds));
    showToast("All threads joined for analysis", "success");
  };

  const handleClearJoinedThreads = () => {
    setJoinedThreads(new Set());
    showToast("All threads unjoined", "info");
  };

  const getJoinedThreadsData = () => {
    return emailThreads.filter(thread => joinedThreads.has(thread.id));
  };

  // Generate mock AI results based on tool type
  const generateAIResult = (toolId, email) => {
    const results = {
      "email-summarizer": {
        type: "summary",
        title: "Email Summary",
        content: `This email from ${email.sender} discusses project updates and requires action on budget approval. Key points include timeline adjustments and resource allocation concerns.`,
        confidence: 0.92,
      },
      "sentiment-analyzer": {
        type: "sentiment",
        title: "Sentiment Analysis",
        content: "Neutral to Positive",
        details: {
          sentiment: "neutral-positive",
          confidence: 0.78,
          emotions: ["professional", "concerned", "hopeful"],
        },
      },
      "action-extractor": {
        type: "actions",
        title: "Action Items",
        content: [
          "Review budget proposal by Friday",
          "Schedule team meeting for next week",
          "Provide feedback on timeline adjustments",
        ],
      },
      "priority-detector": {
        type: "priority",
        title: "Priority Assessment",
        content: "Medium Priority",
        details: {
          score: 6.5,
          factors: [
            "deadline mentioned",
            "multiple stakeholders",
            "budget impact",
          ],
        },
      },
      "contact-extractor": {
        type: "contacts",
        title: "Extracted Contacts",
        content: [
          {
            name: "John Smith",
            email: "john.smith@company.com",
            role: "Project Manager",
          },
          {
            name: "Sarah Johnson",
            email: "sarah.j@company.com",
            role: "Budget Analyst",
          },
        ],
      },
    };

    return (
      results[toolId] || {
        type: "general",
        title: "AI Analysis",
        content: `AI analysis completed for ${toolId}. Results are available for review.`,
        confidence: 0.85,
      }
    );
  };

  // Handle AI tool activation
  const handleActivateAITool = (toolId, email) => {
    console.log(
      `[EmailMgmt] AI - Activating tool ${toolId} for email ${email.id}`
    );
    console.log(`[EmailMgmt] AI - Email subject: ${email.subject}`);
    console.log(
      `[EmailMgmt] MODAL_DEBUG - Current modal states before AI activation:`,
      {
        showAIToolsModal,
        showEmailDetailModal,
        showComposeModal,
        showBulkAIToolsModal,
        showAISearchModal,
        showSmartReplyModal,
        selectedEmail: selectedEmail?.id,
      }
    );

    setSelectedEmail(email);

    // Handle delete operations
    if (toolId.startsWith("delete-")) {
      const actualToolId = toolId.replace("delete-", "");
      console.log(`[EmailMgmt] AI - Deleting results for tool ${actualToolId} on email ${email.id}`);
      
      setEmails((prev) => {
        const updated = prev.map((e) => {
          if (e.id === email.id) {
            const updatedEmail = {
              ...e,
              aiResults: {
                ...e.aiResults,
              },
            };
            
            // Remove the specific tool result
            delete updatedEmail.aiResults[actualToolId];
            
            // If no AI results remain, mark as not processed
            if (Object.keys(updatedEmail.aiResults).length === 0) {
              updatedEmail.aiProcessed = false;
            }
            
            // Update selectedEmail if it's the same email
            if (selectedEmail && selectedEmail.id === e.id) {
              setSelectedEmail(updatedEmail);
            }
            
            return updatedEmail;
          }
          return e;
        });
        return updated;
      });

      showToast(`${actualToolId} results deleted`, "info");
      return;
    }

    // Special handling for smart reply - generate result and show in AI Tools modal
    if (toolId === "smart-reply") {
      console.log(
        `[EmailMgmt] MODAL_DEBUG - Processing Smart Reply for tool ${toolId}`
      );
      
      // Generate smart reply result immediately
      const smartReplyResult = {
        type: "smart-reply",
        title: "Smart Reply Suggestions",
        content: [
          {
            tone: "Professional",
            suggestion: `Thank you for your email regarding ${email.subject}. I appreciate you bringing this to my attention and will review the details carefully. I'll get back to you with my thoughts by end of business tomorrow.`,
            confidence: 0.92
          },
          {
            tone: "Friendly",
            suggestion: `Hi! Thanks for reaching out about ${email.subject}. This looks interesting and I'd love to discuss it further. Would you be available for a quick call this week to go over the details?`,
            confidence: 0.88
          },
          {
            tone: "Brief",
            suggestion: `Received, thank you. I'll review and respond by tomorrow.`,
            confidence: 0.85
          }
        ],
        timestamp: new Date().toISOString(),
        toolId: "smart-reply"
      };

      // Update email with smart reply results
      setEmails((prev) => {
        const updated = prev.map((e) => {
          if (e.id === email.id) {
            const updatedEmail = {
              ...e,
              aiProcessed: true,
              aiResults: {
                ...e.aiResults,
                "smart-reply": smartReplyResult,
              },
            };
            
            // Update selectedEmail if it's the same email
            if (selectedEmail && selectedEmail.id === e.id) {
              setSelectedEmail(updatedEmail);
            }
            
            return updatedEmail;
          }
          return e;
        });
        return updated;
      });

      // Show completion toast
      showToast("Smart Reply suggestions generated", "success");
      
      // Open AI Tools modal to show the results
      setShowAIToolsModal(true);
      return;
    }

    // Check if email is already being processed
    const isAlreadyProcessing = activeAIProcesses.some(
      (p) => p.emailId === email.id && p.toolId === toolId
    );
    if (isAlreadyProcessing) {
      console.log(
        `[EmailMgmt] AI - Tool ${toolId} is already processing for email ${email.id}, skipping`
      );
      showToast(`${toolId} is already processing for this email`, "info");
      return;
    }

    // Check if this specific tool has already been completed for this email
    const emailStatus = getEmailProcessingStatus(email);
    const hasToolResult = email.aiResults && email.aiResults[toolId];

    if (emailStatus === "ready" && hasToolResult) {
      console.log(
        `[EmailMgmt] AI - Tool ${toolId} already completed for email ${email.id}`
      );
      showToast(
        `${toolId} has already been completed for this email. Opening results...`,
        "info"
      );
      // Open AI Tools modal to show existing results
      setShowAIToolsModal(true);
      return;
    }

    // Simulate AI processing
    const newProcess = {
      id: Date.now(),
      toolId,
      emailId: email.id,
      status: "processing",
      progress: 0,
      startTime: new Date(),
    };

    console.log(
      `[EmailMgmt] AI_PROCESS - Starting new AI process:`,
      newProcess
    );
    setActiveAIProcesses((prev) => {
      const updated = [...prev, newProcess];
      console.log(
        `[EmailMgmt] AI_PROCESS - Updated active processes:`,
        updated
      );
      return updated;
    });

    // Simulate progress
    const progressInterval = setInterval(() => {
      setActiveAIProcesses((prev) =>
        prev.map((process) => {
          if (process.id === newProcess.id) {
            const updatedProgress = Math.min(process.progress + 10, 100);
            console.log(
              `[EmailMgmt] AI_PROGRESS - Tool ${toolId} progress: ${updatedProgress}%`
            );
            return { ...process, progress: updatedProgress };
          }
          return process;
        })
      );
    }, 500);

    // Complete after 5 seconds
    setTimeout(() => {
      try {
        console.log(
          `[EmailMgmt] AI_COMPLETE - Starting completion process for tool ${toolId}`
        );
        clearInterval(progressInterval);

        // Generate AI result
        const aiResult = generateAIResult(toolId, email);
        console.log(
          `[EmailMgmt] AI_RESULT - Generated result for ${toolId}:`,
          aiResult
        );

        // Batch state updates together
        setActiveAIProcesses((prev) => {
          const filtered = prev.filter(
            (process) => process.id !== newProcess.id
          );
          console.log(
            `[EmailMgmt] AI_PROCESS - Removing completed process. Remaining:`,
            filtered
          );
          return filtered;
        });

        setEmails((prev) => {
          const updated = prev.map((e) => {
            if (e.id === email.id) {
              const updatedEmail = {
                ...e,
                aiProcessed: true,
                aiResults: {
                  ...e.aiResults,
                  [toolId]: {
                    ...aiResult,
                    timestamp: new Date().toISOString(),
                    toolId,
                  },
                },
              };
              console.log(
                `[EmailMgmt] EMAIL_UPDATE - Updated email ${e.id} with AI results:`,
                updatedEmail.aiResults
              );
              
              // Update selectedEmail if it's the same email
              if (selectedEmail && selectedEmail.id === e.id) {
                console.log(`[EmailMgmt] EMAIL_UPDATE - Updating selectedEmail with new AI results`);
                setSelectedEmail(updatedEmail);
              }
              
              return updatedEmail;
            }
            return e;
          });
          console.log(
            `[EmailMgmt] EMAIL_UPDATE - Total emails after update:`,
            updated.length
          );
          return updated;
        });

        // Show completion toast
        const tool = availableAITools.find((t) => t.id === toolId);
        showToast(
          `${tool?.name || "AI Tool"} completed for "${email.subject}"`,
          "success"
        );

        console.log(
          `[EmailMgmt] AI - Completed processing for tool ${toolId} on email ${email.id}`
        );

        // Check if AI Tools modal should be opened automatically
        console.log(
          `[EmailMgmt] MODAL_DEBUG - Checking if AI Tools modal should auto-open`
        );
        console.log(
          `[EmailMgmt] MODAL_DEBUG - Current modal states after AI completion:`,
          {
            showAIToolsModal,
            showEmailDetailModal,
            showComposeModal,
            showBulkAIToolsModal,
            showAISearchModal,
            showSmartReplyModal,
            selectedEmail: selectedEmail?.id,
          }
        );

        // Auto-open AI Tools modal if no other modals are open
        if (
          !showEmailDetailModal &&
          !showComposeModal &&
          !showBulkAIToolsModal &&
          !showAISearchModal &&
          !showSmartReplyModal &&
          !showAIToolsModal
        ) {
          console.log(
            `[EmailMgmt] MODAL_DEBUG - Auto-opening AI Tools modal after completion`
          );
          setTimeout(() => {
            setShowAIToolsModal(true);
          }, 100); // Small delay to ensure state updates are complete
        } else {
          console.log(
            `[EmailMgmt] MODAL_DEBUG - Not auto-opening AI Tools modal - other modals are open`
          );
        }
      } catch (error) {
        console.error(
          `[EmailMgmt] AI - Error completing processing for tool ${toolId}:`,
          error
        );
        console.error(`[EmailMgmt] AI - Error stack:`, error.stack);
        // Ensure cleanup even if error occurs
        clearInterval(progressInterval);
        setActiveAIProcesses((prev) =>
          prev.filter((process) => process.id !== newProcess.id)
        );
      }
    }, 5000);
  };

  // Handle email selection
  const handleEmailSelect = (emailId) => {
    setSelectedEmails((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(emailId)) {
        newSet.delete(emailId);
      } else {
        newSet.add(emailId);
      }
      return newSet;
    });
  };

  // Handle select all emails
  const handleSelectAll = () => {
    if (selectedEmails.size === filteredEmails.length) {
      setSelectedEmails(new Set());
    } else {
      setSelectedEmails(new Set(filteredEmails.map((email) => email.id)));
    }
  };

  // Handle clear selection
  const handleClearSelection = () => {
    setSelectedEmails(new Set());
    setSelectionMode(false);
  };

  // Handle bulk AI tools
  const handleBulkAITools = () => {
    if (selectedEmails.size === 0) return;
    setShowBulkAIToolsModal(true);
  };

  // Handle email compose
  const handleComposeEmail = () => {
    setShowComposeModal(true);
  };

  // Handle email sending
  const handleSendEmail = async (emailData) => {
    try {
      // Add user_id and sender_email to the email data
      const emailToSend = {
        ...emailData,
        user_id: currentUser.id,
        sender_email: currentUser.email,
      };
      
      await hybridEmailService.sendEmail(emailToSend);
      showToast("Email sent successfully!", "success");
      fetchEmails(); // Refresh the email list
    } catch (error) {
      console.error("Failed to send email:", error);
      showToast("Failed to send email. Please try again.", "danger");
    }
  };

  // Handle email detail view
  const handleViewEmail = (email) => {
    setSelectedEmail(email);
    setShowEmailDetailModal(true);
  };

  // Handle AI tools modal
  const handleOpenAITools = (email) => {
    console.log(
      `[EmailMgmt] MODAL_DEBUG - handleOpenAITools called for email:`,
      email?.id
    );
    console.log(
      `[EmailMgmt] MODAL_DEBUG - Current modal states before opening AI Tools:`,
      {
        showAIToolsModal,
        showEmailDetailModal,
        showComposeModal,
        showBulkAIToolsModal,
        showAISearchModal,
        showSmartReplyModal,
      }
    );
    setSelectedEmail(email);
    setShowAIToolsModal(true);
    console.log(`[EmailMgmt] MODAL_DEBUG - AI Tools modal state set to true`);
  };

  // Determine email processing status
  const getEmailProcessingStatus = (email) => {
    // Check if email is currently being processed
    const isBeingProcessed = activeAIProcesses.some(
      (p) => p.emailId === email.id
    );

    if (isBeingProcessed) {
      // Find the active process to determine which stage
      const activeProcess = activeAIProcesses.find(
        (p) => p.emailId === email.id
      );
      if (activeProcess) {
        // If progress is less than 50%, it's parsing
        // If progress is 50% or more, it's AI processing
        return activeProcess.progress < 50 ? "parsing" : "ai_processing";
      }
      return "parsing";
    }

    // If email has AI results, it's ready
    if (
      email.aiProcessed &&
      email.aiResults &&
      Object.keys(email.aiResults).length > 0
    ) {
      return "ready";
    }

    // If email has been processed but no specific AI results, it's ready
    if (email.aiProcessed) {
      return "ready";
    }

    // Default state is received
    return "received";
  };

  // Get progress for active AI processes
  const getEmailProcessingProgress = (email) => {
    const activeProcess = activeAIProcesses.find((p) => p.emailId === email.id);
    return activeProcess ? activeProcess.progress : 0;
  };

  // Generate mock emails for fallback when database is not available
  const generateMockEmails = () => {
    const mockEmails = [
      {
        id: "mock-1",
        subject: "Project Status Update - EPCM Initiative",
        sender: "project.manager@constructai.biz",
        recipient: "alistair.tennant@constructai.biz",
        recipient_user_id: "22564dd8-9bcb-41c3-acc5-569e87551fd1",
        sentDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        body: "Dear Team,\n\nI'm writing to provide you with an update on the EPCM Initiative project. We've made significant progress on the design phase and are now moving into the procurement stage.\n\nKey highlights:\n- Design phase 95% complete\n- Procurement documents finalized\n- Construction timeline updated\n\nPlease review the attached documents and provide your feedback by Friday.\n\nBest regards,\nProject Manager",
        snippet: "Project update on EPCM Initiative - Design phase 95% complete, moving to procurement stage...",
        status: "inbox",
        priority: "high",
        threadId: "thread-1",
        hasAttachments: true,
        isRead: false,
        isFlagged: true,
        is_sent: false,
        is_draft: false,
        is_archived: false,
        aiProcessed: true,
        aiResults: {
          "email-summarizer": {
            type: "summary",
            content: "Project update email with design phase completion and procurement stage transition. Requires feedback by Friday.",
            timestamp: new Date().toISOString()
          },
          "action-extractor": {
            type: "actions",
            content: [
              "Review attached documents",
              "Provide feedback by Friday",
              "Check updated construction timeline"
            ],
            timestamp: new Date().toISOString()
          }
        }
      },
      {
        id: "mock-2",
        subject: "Meeting Reminder: Weekly EPCM Review",
        sender: "director.engineering@constructai.biz",
        recipient: "alistair.tennant@constructai.biz",
        recipient_user_id: "22564dd8-9bcb-41c3-acc5-569e87551fd1",
        sentDate: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        body: "Hi Team,\n\nThis is a reminder about our weekly EPCM review meeting scheduled for tomorrow at 10:00 AM in Conference Room 3.\n\nAgenda:\n1. Review of ongoing projects\n2. Resource allocation discussion\n3. Risk assessment update\n4. Q&A\n\nPlease come prepared with your project status reports.\n\nRegards,\nDirector of Engineering",
        snippet: "Reminder: Weekly EPCM review meeting tomorrow at 10:00 AM in Conference Room 3...",
        status: "inbox",
        priority: "normal",
        threadId: "thread-2",
        hasAttachments: false,
        isRead: true,
        isFlagged: false,
        is_sent: false,
        is_draft: false,
        is_archived: false,
        aiProcessed: false,
        aiResults: {}
      },
      {
        id: "mock-3",
        subject: "Budget Approval Request - Phase 2 Development",
        sender: "alistair.tennant@constructai.biz",
        recipient: "finance.director@constructai.biz",
        recipient_user_id: "finance-director-id",
        sentDate: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
        body: "Dear Finance Director,\n\nI'm requesting approval for the Phase 2 development budget of $2.5M as outlined in the attached proposal.\n\nThe budget breakdown includes:\n- Materials: $1.2M\n- Labor: $800K\n- Equipment: $300K\n- Contingency: $200K\n\nThis approval is critical for maintaining our project timeline. Please let me know if you need any additional information.\n\nBest regards,\nAlistair Tennant\nProject Lead",
        snippet: "Requesting approval for Phase 2 development budget of $2.5M...",
        status: "sent",
        priority: "high",
        threadId: "thread-3",
        hasAttachments: true,
        isRead: true,
        isFlagged: false,
        is_sent: true,
        is_draft: false,
        is_archived: false,
        aiProcessed: true,
        aiResults: {
          "sentiment-analyzer": {
            type: "sentiment",
            content: "Professional and urgent",
            details: {
              sentiment: "professional-urgent",
              confidence: 0.85
            },
            timestamp: new Date().toISOString()
          }
        }
      },
      {
        id: "mock-4",
        subject: "FWD: Safety Protocol Updates",
        sender: "hse.manager@constructai.biz",
        recipient: "all.employees@constructai.biz",
        recipient_user_id: null,
        sentDate: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
        body: "----- Forwarded Message -----\nFrom: HSE Manager\nTo: All Employees\nSubject: Safety Protocol Updates\n\nEffective immediately, we are implementing updated safety protocols across all project sites.\n\nKey changes:\n1. New PPE requirements\n2. Updated emergency procedures\n3. Enhanced training schedule\n\nPlease review the attached documentation and confirm receipt.\n\nThank you for your attention to safety.\n\nHSE Department",
        snippet: "Forwarded safety protocol updates - New PPE requirements and emergency procedures...",
        status: "inbox",
        priority: "normal",
        threadId: "thread-4",
        hasAttachments: true,
        isRead: false,
        isFlagged: false,
        is_sent: false,
        is_draft: false,
        is_archived: false,
        aiProcessed: false,
        aiResults: {}
      },
      {
        id: "mock-5",
        subject: "Draft: Q3 Performance Review Template",
        sender: "alistair.tennant@constructai.biz",
        recipient: "hr.manager@constructai.biz",
        recipient_user_id: "hr-manager-id",
        sentDate: new Date(Date.now() - 120 * 60 * 60 * 1000).toISOString(),
        body: "This is a draft of the Q3 performance review template for your review.\n\nPlease let me know if you have any suggestions or modifications before we distribute to all managers.\n\nKey sections:\n- Performance metrics\n- Goal assessment\n- Development planning\n- Feedback section\n\nLooking forward to your feedback.\n\nBest,\nAlistair",
        snippet: "Draft Q3 performance review template for review...",
        status: "draft",
        priority: "normal",
        threadId: "thread-5",
        hasAttachments: false,
        isRead: true,
        isFlagged: false,
        is_sent: false,
        is_draft: true,
        is_archived: false,
        aiProcessed: false,
        aiResults: {}
      }
    ];

    return mockEmails;
  };

  // Note: Removed full-page loading state to prevent flickering
  // Loading indicators are now shown within individual content areas

  return (
    <div
      style={{
        "--primary-color": "#4A89DC",
        "--secondary-color": "#5D9CEC",
        "--text-color": "#1f2937",
        "--bg-color": "#f9fafb",
        "--card-bg": "#ffffff",
        "--border-color": "#e5e7eb",
        marginTop: "2rem",
        paddingTop: "1rem",
        paddingLeft: "2rem",
        paddingRight: "2rem",
        position: "relative",
        zIndex: 1,
      }}
    >
      <style>{`
          /* Email Processing Pipeline */
          .email-processing-pipeline {
            display: flex;
            justify-content: space-between;
            margin-bottom: 1rem;
            padding: 0.5rem;
            background: #f8f9fa;
            border-radius: 8px;
          }
          .pipeline-stage {
            flex: 1;
            text-align: center;
            padding: 0.5rem;
            position: relative;
          }
          .pipeline-stage:not(:last-child):after {
            content: "→";
            position: absolute;
            right: -10px;
            top: 50%;
            transform: translateY(-50%);
            color: #6c757d;
          }
          .pipeline-stage.active {
            font-weight: bold;
            color: var(--primary-color);
          }
          .pipeline-stage.completed {
            color: #28a745;
          }
          .pipeline-stage.pending {
            color: #ffc107;
          }
          .pipeline-stage.failed {
            color: #dc3545;
          }

          .settings-card {
            background: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.02);
            transition: all 0.2s ease;
        }
        .settings-card:hover {
          box-shadow: 0 4px 6px rgba(0,0,0,0.03);
        }
        .settings-header {
          background: #4A89DC;
          color: white;
          border-radius: 8px 8px 0 0;
        }
        .form-label {
          font-weight: 500;
          color: var(--text-color);
          margin-bottom: 8px;
        }
        .btn-primary {
          background: #4A89DC;
          border-color: #5D9CEC;
          color: #ffffff !important;
        }
        .btn-primary:hover {
          background: #5D9CEC;
          border-color: #5D9CEC;
          color: #ffffff !important;
        }
        .btn-ai-tools {
          background: #FF6B35;
          border-color: #FF6B35;
          color: #ffffff !important;
        }
        .btn-ai-tools:hover {
          background: #E55A2B;
          border-color: #E55A2B;
          color: #ffffff !important;
        }
        .card-body, .card-header, .card-title, .card-text {
          color: #000000 !important;
        }
        .text-muted {
          color: #6c757d !important;
        }
        .text-primary {
          color: #4A89DC !important;
        }
        .email-card {
          transition: all 0.2s ease;
          cursor: pointer;
        }
        .email-card:hover {
          box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        .email-card.unread {
          border-left: 4px solid #4A89DC;
          background-color: #f8f9ff;
        }
        .email-card.flagged {
          border-left: 4px solid #dc3545;
        }
        .nav-tabs .nav-link.active {
          background-color: #4A89DC;
          border-color: #4A89DC;
          color: white;
        }
        .nav-tabs .nav-link {
          color: #4A89DC;
        }
        h4, h5, h6 {
          color: #4A89DC !important;
        }

        /* Thread joining styles */
        .joined-thread {
          border-left: 4px solid #28a745 !important;
          background-color: #f8fff8 !important;
        }
        
        .join-thread-checkbox {
          margin-right: 8px;
        }
        
        .joined-threads-badge {
          background-color: #28a745;
          color: white;
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 0.8rem;
        }
        
        .two-column-layout {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }
        
        @media (max-width: 768px) {
          .two-column-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Accordion Component */}
      {isSettingsInitialized && settingsManager ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <div className="settings-card p-3 mb-4">
          <p className="text-muted">Settings not initialized. Accordion menu unavailable.</p>
        </div>
      )}

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-4 settings-card">
        <div>
          <h4
            className="mb-0"
            style={{
              color: "var(--text-color)",
              fontWeight: "600",
            }}
          >
            <i className="bi bi-envelope me-2"></i>Email Management Hub
          </h4>
          <p className="mb-0 text-muted small">
            AI-powered email management and communication system
          </p>
        </div>
        <div className="d-flex gap-3">
          <Button
            variant="outline-info"
            title="AI-powered email search"
            onClick={() => setShowAISearchModal(true)}
          >
            <i className="bi bi-chat-dots me-2"></i>AI Search
          </Button>
          <Button
            variant="outline-primary"
            title="Refresh emails"
            onClick={fetchEmails}
            disabled={isLoading}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            {isLoading ? "Refreshing..." : "Refresh"}
          </Button>
          <Button
            variant="outline-secondary"
            title="Manage email signatures"
            onClick={() => {
              console.log('[EmailMgmt] Opening signatures modal, currentUser:', currentUser);
              setShowSignaturesModal(true);
            }}
          >
            <i className="bi bi-pen me-2"></i>Signatures
          </Button>
          <Button
            variant="primary"
            title="Compose new email"
            onClick={handleComposeEmail}
          >
            <i className="bi bi-pencil-square me-2"></i>Compose Email
          </Button>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <Alert
          variant="danger"
          dismissible
          onClose={() => setError(null)}
          className="mb-4"
        >
          {error}
        </Alert>
      )}

      {/* Email Summary Cards */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <div className="settings-card p-3 text-center position-relative">
            <i className="bi bi-envelope fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1">Total Emails</h6>
            <h4 className="mb-0 text-primary">{stats.totalEmails}</h4>
            <small className="text-muted">All accessible emails</small>
            <Button 
              variant="link" 
              className="position-absolute top-0 end-0 p-1 text-muted"
              onClick={() => fetchEmails()}
              title="Reset statistics"
            >
              <i className="bi bi-arrow-clockwise"></i>
            </Button>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center position-relative">
            <i className="bi bi-envelope-open fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">Unread</h6>
            <h4 className="mb-0 text-warning">{stats.unreadEmails}</h4>
            <small className="text-muted">Require attention</small>
            <Button 
              variant="link" 
              className="position-absolute top-0 end-0 p-1 text-muted"
              onClick={() => fetchEmails()}
              title="Reset statistics"
            >
              <i className="bi bi-arrow-clockwise"></i>
            </Button>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center position-relative">
            <i className="bi bi-chat-dots fs-1 text-info mb-2 d-block"></i>
            <h6 className="mb-1">Threads</h6>
            <h4 className="mb-0 text-info">{stats.threadsCount}</h4>
            <small className="text-muted">Conversation threads</small>
            <Button 
              variant="link" 
              className="position-absolute top-0 end-0 p-1 text-muted"
              onClick={() => fetchEmails()}
              title="Reset statistics"
            >
              <i className="bi bi-arrow-clockwise"></i>
            </Button>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center position-relative">
            <i className="bi bi-robot fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">AI Processed</h6>
            <h4 className="mb-0 text-success">{stats.aiProcessedEmails}</h4>
            <small className="text-muted">Enhanced with AI</small>
            <Button 
              variant="link" 
              className="position-absolute top-0 end-0 p-1 text-muted"
              onClick={() => fetchEmails()}
              title="Reset statistics"
            >
              <i className="bi bi-arrow-clockwise"></i>
            </Button>
          </div>
        </Col>
      </Row>

      {/* Active AI Processes */}
      {activeAIProcesses.length > 0 && (
        <div className="settings-card p-3 mb-4">
          <h6 className="mb-3 d-flex align-items-center">
            <i className="bi bi-gear-fill me-2"></i>Active AI Processes
            <OverlayTrigger
              trigger="click"
              placement="right"
              overlay={
                <Popover id="ai-processes-popover">
                  <Popover.Header as="h3">
                    AI Processing Indicator
                  </Popover.Header>
                  <Popover.Body>
                    This shows background AI tasks enhancing your emails. When
                    complete, emails will have AI-generated insights like
                    summaries, action items, or suggested replies.
                  </Popover.Body>
                </Popover>
              }
            >
              <i
                className="bi bi-info-circle ms-2"
                style={{ cursor: "pointer" }}
              />
            </OverlayTrigger>
          </h6>
          {activeAIProcesses.map((process) => {
            const tool = availableAITools.find((t) => t.id === process.toolId);
            return (
              <div key={process.id} className="mb-2">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <small>
                    <i className={`${tool?.icon} me-1`}></i>
                    {tool?.name} - {selectedEmail?.subject}
                  </small>
                  <Badge
                    bg={process.status === "completed" ? "success" : "primary"}
                  >
                    {process.status}
                  </Badge>
                </div>
                <ProgressBar
                  now={process.progress}
                  variant={
                    process.status === "completed" ? "success" : "primary"
                  }
                  size="sm"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Joined Threads Summary */}
      {joinedThreads.size > 0 && (
        <div className="settings-card p-3 mb-4">
          <div className="d-flex justify-content-between align-items-center">
            <h6 className="mb-0">
              <i className="bi bi-link-45deg me-2"></i>
              Joined Threads for Analysis
            </h6>
            <div className="d-flex gap-2">
              <Badge bg="success" className="joined-threads-badge">
                {joinedThreads.size} joined
              </Badge>
              <Button
                variant="outline-success"
                size="sm"
                onClick={() => setShowJoinedThreadsView(true)}
              >
                <i className="bi bi-eye me-1"></i>View Joined
              </Button>
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={handleClearJoinedThreads}
              >
                <i className="bi bi-x-circle me-1"></i>Clear All
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Email Tabs */}
      <div className="settings-card mb-4">
        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k)}
          className="mb-3"
        >
          <Tab
            eventKey="inbox"
            title={`📥 Inbox (${emails.filter((e) => e.recipient === currentUser?.email && !e.is_archived).length})`}
          />
          <Tab
            eventKey="sent"
            title={`📤 Sent (${(() => {
              const count = emails.filter((e) => e.is_sent && e.sender === currentUser?.email).length;
              console.log('[EmailMgmt] TAB_COUNTER - Sent tab counter:', count, 'currentUser?.email:', currentUser?.email);
              return count;
            })()})`}
          />
          <Tab
            eventKey="drafts"
            title={`📝 Drafts (${(() => {
              const count = emails.filter((e) => e.is_draft && e.sender === currentUser?.email).length;
              console.log('[EmailMgmt] TAB_COUNTER - Drafts tab counter:', count, 'currentUser?.email:', currentUser?.email);
              return count;
            })()})`}
          />
          <Tab
            eventKey="archived"
            title={`📦 Archived (${emails.filter((e) => e.is_archived || e.status === "archived").length})`}
          />
          <Tab
            eventKey="flagged"
            title={`🚩 Flagged (${emails.filter((e) => e.isFlagged).length})`}
          />
          <Tab
            eventKey="threads"
            title={`💬 Threads (${emailThreads.length})`}
          />
        </Tabs>

        {/* Filters and Controls */}
        <Row className="mb-3">
          <Col md={8}>
            <Row className="g-2">
              <Col md={4}>
                <InputGroup size="sm">
                  <InputGroup.Text>
                    <i className="bi bi-search"></i>
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search emails..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col md={3}>
                <Form.Select
                  size="sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  {emailStatuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </Form.Select>
              </Col>
              <Col md={3}>
                <Form.Select
                  size="sm"
                  value={attachmentFilter}
                  onChange={(e) => setAttachmentFilter(e.target.value)}
                >
                  <option value="all">All Attachments</option>
                  <option value="with">With Attachments</option>
                  <option value="without">Without Attachments</option>
                </Form.Select>
              </Col>
              <Col md={2}>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                    setAttachmentFilter("all");
                  }}
                  className="w-100"
                >
                  Clear Filters
                </Button>
              </Col>
            </Row>
          </Col>
          <Col md={4} className="text-end">
            <div className="d-flex gap-2 justify-content-end">
              {/* Thread Joining Controls */}
              {activeTab === "threads" && (
                <>
                  {joinedThreads.size === emailThreads.length && emailThreads.length > 0 ? (
                    <Button
                      variant="outline-warning"
                      size="sm"
                      onClick={handleClearJoinedThreads}
                      title="Unjoin all threads from analysis"
                    >
                      <i className="bi bi-link-45deg me-1"></i>Unjoin All
                    </Button>
                  ) : (
                    <Button
                      variant="outline-success"
                      size="sm"
                      onClick={handleJoinAllThreads}
                      title="Join all threads for analysis"
                    >
                      <i className="bi bi-link-45deg me-1"></i>Join All ({emailThreads.length - joinedThreads.size} remaining)
                    </Button>
                  )}
                  {joinedThreads.size > 0 && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => setShowBulkAIToolsModal(true)}
                      title="Run AI tools on joined threads"
                    >
                      <i className="bi bi-robot me-1"></i>AI Tools ({joinedThreads.size})
                    </Button>
                  )}
                </>
              )}
              
              {/* Selection Mode Controls */}
              <Form.Check
                type="checkbox"
                id="selection-mode"
                label="Select Mode"
                checked={selectionMode}
                onChange={(e) => setSelectionMode(e.target.checked)}
                className="me-2"
              />
              {selectionMode && (
                <>
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={handleSelectAll}
                  >
                    {selectedEmails.size === filteredEmails.length ? "Deselect All" : "Select All"}
                  </Button>
                  {selectedEmails.size > 0 && (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleBulkAITools}
                      >
                        <i className="bi bi-robot me-1"></i>AI Tools ({selectedEmails.size})
                      </Button>
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={handleClearSelection}
                      >
                        Clear
                      </Button>
                    </>
                  )}
                </>
              )}
            </div>
          </Col>
        </Row>

        {/* Email Content */}
        {activeTab === "threads" ? (
          <EmailThreadView
            threads={emailThreads}
            onSelectThread={(thread) => console.log("Selected thread:", thread)}
            onViewEmail={handleViewEmail}
            onActivateAITool={handleActivateAITool}
            activeAIProcesses={activeAIProcesses}
            searchTerm={searchTerm}
            statusFilter={statusFilter}
            attachmentFilter={attachmentFilter}
            currentUser={currentUser}
            joinedThreads={joinedThreads}
            onJoinThread={handleJoinThread}
          />
        ) : (
          <div className="two-column-layout">
            {filteredEmails.length === 0 ? (
              <div className="text-center py-4" style={{ gridColumn: "1 / -1" }}>
                <i className="bi bi-inbox fs-1 text-muted mb-3 d-block"></i>
                <p className="text-muted">No emails found in this category.</p>
                {activeTab === "inbox" && (
                  <Button variant="primary" onClick={handleComposeEmail}>
                    <i className="bi bi-pencil-square me-2"></i>Compose Your First Email
                  </Button>
                )}
              </div>
            ) : (
              filteredEmails.map((email) => (
                <Card
                  key={email.id}
                  className={`email-card mb-3 ${!email.isRead ? "unread" : ""} ${
                    email.isFlagged ? "flagged" : ""
                  } ${selectedEmails.has(email.id) ? "border-primary" : ""}`}
                  onClick={() => !selectionMode && handleViewEmail(email)}
                  style={{ cursor: selectionMode ? "default" : "pointer" }}
                >
                  <Card.Header className="d-flex justify-content-between align-items-center py-2">
                    <div className="d-flex align-items-center">
                      {selectionMode && (
                        <Form.Check
                          type="checkbox"
                          checked={selectedEmails.has(email.id)}
                          onChange={() => handleEmailSelect(email.id)}
                          className="me-2"
                          onClick={(e) => e.stopPropagation()}
                        />
                      )}
                      <div>
                        <strong className="text-truncate d-block" style={{ maxWidth: "200px" }}>
                          {email.sender}
                        </strong>
                        <small className="text-muted">
                          {new Date(email.sentDate).toLocaleDateString()}
                        </small>
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <EmailStatusIndicator
                        status={getEmailProcessingStatus(email)}
                        progress={getEmailProcessingProgress(email)}
                        showProgress={activeAIProcesses.some((p) => p.emailId === email.id)}
                        size="compact"
                      />
                      {email.hasAttachments && (
                        <Badge bg="secondary">
                          <i className="bi bi-paperclip"></i>
                        </Badge>
                      )}
                      {email.isFlagged && (
                        <Badge bg="danger">
                          <i className="bi bi-flag-fill"></i>
                        </Badge>
                      )}
                      <Button
                        variant="outline-warning"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenAITools(email);
                        }}
                        title="AI Tools & Agents"
                        style={{
                          backgroundColor: '#f59e0b',
                          borderColor: '#f59e0b',
                          color: 'black',
                          marginRight: '8px'
                        }}
                      >
                        <i className="bi bi-robot" style={{ color: 'black' }}></i>
                      </Button>
                      <Dropdown onClick={(e) => e.stopPropagation()}>
                        <Dropdown.Toggle variant="link" size="sm" className="p-0">
                          <i className="bi bi-three-dots-vertical"></i>
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Item onClick={() => handleViewEmail(email)}>
                            <i className="bi bi-eye me-2"></i>View Email
                          </Dropdown.Item>
                          <Dropdown.Item onClick={() => handleOpenAITools(email)}>
                            <i className="bi bi-robot me-2"></i>AI Tools
                          </Dropdown.Item>
                          <Dropdown.Divider />
                          <Dropdown.Item onClick={() => console.log("Mark as read")}>
                            <i className="bi bi-check-circle me-2"></i>Mark as Read
                          </Dropdown.Item>
                          <Dropdown.Item onClick={() => console.log("Archive email")}>
                            <i className="bi bi-archive me-2"></i>Archive
                          </Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
                    </div>
                  </Card.Header>
                  <Card.Body className="py-2">
                    <h6 className="card-title mb-1 text-truncate">{email.subject}</h6>
                    <p className="card-text text-muted small mb-0" style={{ 
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden"
                    }}>
                      {email.snippet}
                    </p>
                  </Card.Body>
                </Card>
              ))
            )}
          </div>
        )}
      </div>

      {/* Toast Notifications */}
      <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 1050 }}>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast show mb-2 bg-${toast.variant} text-white`}
            role="alert"
          >
            <div className="toast-body">
              {toast.message}
            </div>
          </div>
        ))}
      </div>

      {/* Modals */}
      <EmailComposeModal
        show={showComposeModal}
        onHide={() => setShowComposeModal(false)}
        onSend={handleSendEmail}
        currentUser={currentUser}
      />

      <EmailDetailModal
        show={showEmailDetailModal}
        onHide={() => setShowEmailDetailModal(false)}
        email={selectedEmail}
        onActivateAITool={handleActivateAITool}
        onOpenAITools={() => setShowAIToolsModal(true)}
        availableAITools={availableAITools}
      />

      <EmailAIToolsModal
        show={showAIToolsModal}
        onHide={() => setShowAIToolsModal(false)}
        email={selectedEmail}
        availableTools={availableAITools}
        onActivateTool={handleActivateAITool}
      />

      <EmailBulkAIToolsModal
        show={showBulkAIToolsModal}
        onHide={() => setShowBulkAIToolsModal(false)}
        selectedEmails={joinedThreads.size > 0 ? getJoinedThreadsData().flatMap(thread => thread.emails) : Array.from(selectedEmails).map(id => emails.find(e => e.id === id)).filter(Boolean)}
        availableTools={availableAITools}
        onActivateTool={handleActivateAITool}
        isJoinedThreadsMode={joinedThreads.size > 0}
        joinedThreadsCount={joinedThreads.size}
      />

      <EmailSignaturesModal
        show={showSignaturesModal}
        onHide={() => setShowSignaturesModal(false)}
        currentUser={currentUser}
      />

      <EmailAISearchModal
        show={showAISearchModal}
        onHide={() => setShowAISearchModal(false)}
        emails={emails}
        onSelectEmail={handleViewEmail}
      />

      <SmartReplyModal
        show={showSmartReplyModal}
        onHide={() => {
          console.log('[EmailMgmt] MODAL_DEBUG - Closing Smart Reply modal');
          setShowSmartReplyModal(false);
          // Optional: Clear selected email when closing Smart Reply modal
          // setSelectedEmail(null);
        }}
        email={selectedEmail}
        currentUser={currentUser}
      />

      {/* Joined Threads View Modal */}
      <Modal
        show={showJoinedThreadsView}
        onHide={() => setShowJoinedThreadsView(false)}
        size="xl"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-link-45deg me-2"></i>
            Joined Threads Analysis View
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {joinedThreads.size === 0 ? (
            <div className="text-center py-4">
              <i className="bi bi-link-45deg fs-1 text-muted mb-3 d-block"></i>
              <p className="text-muted">No threads joined for analysis.</p>
              <Button variant="primary" onClick={() => setShowJoinedThreadsView(false)}>
                Close
              </Button>
            </div>
          ) : (
            <div>
              <div className="mb-3 p-3 bg-light rounded">
                <h6 className="mb-2">Analysis Summary</h6>
                <Row>
                  <Col md={3}>
                    <strong>Joined Threads:</strong> {joinedThreads.size}
                  </Col>
                  <Col md={3}>
                    <strong>Total Emails:</strong> {getJoinedThreadsData().reduce((sum, thread) => sum + thread.emails.length, 0)}
                  </Col>
                  <Col md={3}>
                    <strong>Participants:</strong> {new Set(getJoinedThreadsData().flatMap(thread => thread.participants)).size}
                  </Col>
                  <Col md={3}>
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => {
                        setShowJoinedThreadsView(false);
                        setShowBulkAIToolsModal(true);
                      }}
                    >
                      <i className="bi bi-robot me-1"></i>Run AI Analysis
                    </Button>
                  </Col>
                </Row>
              </div>
              
              <EmailThreadView
                threads={getJoinedThreadsData()}
                onSelectThread={(thread) => console.log("Selected thread:", thread)}
                onViewEmail={handleViewEmail}
                onActivateAITool={handleActivateAITool}
                activeAIProcesses={activeAIProcesses}
                searchTerm=""
                statusFilter="all"
                attachmentFilter="all"
                currentUser={currentUser}
                joinedThreads={joinedThreads}
                onJoinThread={handleJoinThread}
                showJoinedOnly={true}
              />
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowJoinedThreadsView(false)}>
            Close
          </Button>
          <Button variant="outline-secondary" onClick={handleClearJoinedThreads}>
            <i className="bi bi-x-circle me-1"></i>Clear All Joined
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ModernEmailManagementPage;
