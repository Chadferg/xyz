import React, { useState, useEffect } from "react";
import {
  Card,
  Button,
  Row,
  Col,
  Table,
  Form,
  Modal,
  Badge,
  Spinner,
} from "react-bootstrap";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getSupabase } from "@common/js/auth/00175-supabase-client.js";

const TimesheetPage = () => {
  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  // Add development bypass for authentication
  const isDevelopment =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname.startsWith("192.168.") ||
    window.location.hostname.startsWith("10.") ||
    window.location.hostname.includes(".local");

  // Function to get or generate a proper UUID for guest users
  const getValidUserId = () => {
    // If we have a current user ID that's already a UUID, use it
    if (window.currentUserId && window.currentUserId !== "guest") {
      return window.currentUserId;
    }
    
    // For guest users, generate a consistent UUID
    const GUEST_UUID_KEY = "timesheet_guest_uuid";
    let guestUuid = localStorage.getItem(GUEST_UUID_KEY);
    
    if (!guestUuid) {
      // Generate a valid UUID v4 for guest user
      guestUuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
      localStorage.setItem(GUEST_UUID_KEY, guestUuid);
      console.log("[TimesheetPage] Generated new guest UUID:", guestUuid);
    } else {
      console.log("[TimesheetPage] Using existing guest UUID:", guestUuid);
    }
    
    return guestUuid;
  };

  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        console.log("[TimesheetPage] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[TimesheetPage] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        // Check if settings manager is already initialized
        if (!settingsManager.initialized) {
          await settingsManager.initialize();
          console.log("[TimesheetPage] Settings manager initialized");
          try {
            await settingsManager.applySettings();
            console.log("[TimesheetPage] Settings applied successfully");
          } catch (applyError) {
            console.warn(
              "[TimesheetPage] Could not apply settings, using defaults:",
              applyError
            );
          }
        } else {
          console.log("[TimesheetPage] Settings manager already initialized");
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[TimesheetPage] Error initializing settings:", {
          message: err.message,
          stack: err.stack,
          name: err.name,
        });
        // Even if settings fail, we can still show the page with default settings
        setIsSettingsInitialized(true);
      }
    };
    initSettings();
  }, []);

  // State management
  const [timesheetData, setTimesheetData] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [weekKey, setWeekKey] = useState("");
  const [submissions, setSubmissions] = useState([]); // For previous submissions
  const [currentSubmission, setCurrentSubmission] = useState(null); // Current submission status
  const [isSubmitting, setIsSubmitting] = useState(false); // Submission loading state
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [newTask, setNewTask] = useState({
    description: "",
    project: "",
    mon: "",
    tue: "",
    wed: "",
    thu: "",
    fri: "",
    sat: "",
    sun: "",
  });

  // Project and descriptions state
  const [projects, setProjects] = useState([]);
  const [descriptions, setDescriptions] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [filteredDescriptions, setFilteredDescriptions] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    weekdays: 0,
    weekends: 0,
    dailyAvg: 0,
  });

  // Initialize the page
  useEffect(() => {
    // Set current week
    goToCurrentWeek();
  }, []);

  // Fetch templates from database
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const supabase = await getSupabase();

        // Fetch templates from database
        const { data: templatesData, error } = await supabase
          .from("timesheet_templates")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) {
          console.warn("[TimesheetPage] Error fetching templates:", error);
          // Fallback to localStorage if database fetch fails
          const savedTemplates = JSON.parse(
            localStorage.getItem("timesheetTemplates") || "[]"
          );
          setTemplates(savedTemplates);
        } else {
          setTemplates(templatesData || []);
        }
      } catch (error) {
        console.error(
          "[TimesheetPage] Error fetching templates from database:",
          error
        );
        // Fallback to localStorage
        const savedTemplates = JSON.parse(
          localStorage.getItem("timesheetTemplates") || "[]"
        );
        setTemplates(savedTemplates);
      }
    };

    fetchTemplates();
  }, []);

  // Fetch projects and descriptions from Supabase
  useEffect(() => {
    const fetchProjectsAndDescriptions = async () => {
      try {
        console.log(
          "[TimesheetPage] Starting to fetch projects and descriptions..."
        );
        const supabase = await getSupabase();

        // Fetch all projects (don't filter by status as it may not exist)
        console.log("[TimesheetPage] Fetching projects from Supabase...");
        const { data: projectsData, error: projectsError } = await supabase
          .from("projects")
          .select("id, name, project_type, company_id")
          .order("name");

        if (projectsError) {
          console.warn(
            "[TimesheetPage] Error fetching projects:",
            projectsError
          );
        } else {
          console.log(
            "[TimesheetPage] Successfully fetched projects:",
            projectsData
          );
          setProjects(projectsData || []);
        }

        // Fetch timesheet descriptions (will be filtered by project selection)
        console.log("[TimesheetPage] Fetching descriptions from Supabase...");
        const { data: descriptionsData, error: descriptionsError } =
          await supabase
            .from("timesheet_descriptions")
            .select("id, project_id, code, description, category")
            .eq("is_active", true)
            .order("category", { ascending: true })
            .order("code", { ascending: true });

        if (descriptionsError) {
          console.warn(
            "[TimesheetPage] Error fetching descriptions:",
            descriptionsError
          );
        } else {
          console.log(
            "[TimesheetPage] Successfully fetched descriptions:",
            descriptionsData
          );
          setDescriptions(descriptionsData || []);
        }
      } catch (error) {
        console.error(
          "[TimesheetPage] Error fetching data from Supabase:",
          error
        );
      }
    };

    console.log(
      "[TimesheetPage] useEffect triggered to fetch projects and descriptions"
    );
    fetchProjectsAndDescriptions();
  }, []);

  // Filter descriptions based on selected project
  useEffect(() => {
    if (selectedProject && descriptions.length > 0) {
      const filtered = descriptions.filter(
        (desc) => desc.project_id === selectedProject
      );
      setFilteredDescriptions(filtered);
    } else {
      setFilteredDescriptions(descriptions);
    }
  }, [selectedProject, descriptions]);

  // Load week data when weekKey changes
  useEffect(() => {
    if (weekKey) {
      loadWeekData();
    }
  }, [weekKey]);

  // Function to load saved draft from Supabase
  const loadSavedDraft = async (weekKey) => {
    try {
      const supabase = await getSupabase();
      
      // Check Supabase for saved draft
      const { data: savedDraft, error } = await supabase
        .from("timesheet_submissions")
        .select("tasks")
        .eq("user_id", getValidUserId())
        .eq("week_key", weekKey)
        .eq("status", "draft")
        .single();

      if (error) {
        console.log("[TimesheetPage] No saved draft found in Supabase:", error);
        return null;
      }

      return savedDraft?.tasks || null;
    } catch (error) {
      console.error("[TimesheetPage] Error loading saved draft:", error);
      return null;
    }
  };

  // Function to get current week number
  const getWeekNumber = (date) => {
    const d = new Date(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
    );
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  };

  // Function to go to current week
  const goToCurrentWeek = () => {
    const now = new Date();
    const year = now.getFullYear();
    const week = getWeekNumber(now);
    const newWeekKey = `${year}-W${String(week).padStart(2, "0")}`;
    setWeekKey(newWeekKey);
  };

  // Function to load week data
  const loadWeekData = async () => {
    try {
      // First, try to load from Supabase draft
      const savedDraft = await loadSavedDraft(weekKey);
      
      if (savedDraft) {
        // Load from Supabase draft
        setTimesheetData(savedDraft);
        calculateSummary(savedDraft);
        console.log("[TimesheetPage] Loaded data from Supabase draft");
      } else {
        // Fallback to localStorage
        const weekData = JSON.parse(
          localStorage.getItem(`timesheet_${weekKey}`) || "[]"
        );
        setTimesheetData(weekData);
        calculateSummary(weekData);
        console.log("[TimesheetPage] Loaded data from localStorage");
      }
    } catch (error) {
      console.error("[TimesheetPage] Error loading week data:", error);
      // Fallback to localStorage in case of error
      const weekData = JSON.parse(
        localStorage.getItem(`timesheet_${weekKey}`) || "[]"
      );
      setTimesheetData(weekData);
      calculateSummary(weekData);
    }
  };

  // Function to calculate summary
  const calculateSummary = (data) => {
    const totals = {
      total: 0,
      weekdays: 0,
      weekends: 0,
      dailyAvg: 0,
    };

    data.forEach((row) => {
      const dayHours = {
        mon: parseFloat(row.mon) || 0,
        tue: parseFloat(row.tue) || 0,
        wed: parseFloat(row.wed) || 0,
        thu: parseFloat(row.thu) || 0,
        fri: parseFloat(row.fri) || 0,
        sat: parseFloat(row.sat) || 0,
        sun: parseFloat(row.sun) || 0,
      };

      totals.total += Object.values(dayHours).reduce(
        (sum, hours) => sum + hours,
        0
      );
      totals.weekdays +=
        dayHours.mon +
        dayHours.tue +
        dayHours.wed +
        dayHours.thu +
        dayHours.fri;
      totals.weekends += dayHours.sat + dayHours.sun;
    });

    totals.dailyAvg = totals.total / 7;

    setSummary(totals);
  };

  // Function to add new row
  const addNewRow = () => {
    if (!newTask.description.trim()) {
      alert("Please enter a task description.");
      return;
    }

    const newRow = {
      ...newTask,
      id: Date.now(),
    };

    const updatedData = [...timesheetData, newRow];
    setTimesheetData(updatedData);
    localStorage.setItem(`timesheet_${weekKey}`, JSON.stringify(updatedData));

    // Clear form
    setNewTask({
      description: "",
      project: "",
      mon: "",
      tue: "",
      wed: "",
      thu: "",
      fri: "",
      sat: "",
      sun: "",
    });

    calculateSummary(updatedData);
  };

  // Function to update hours
  const updateHours = (index, day, value) => {
    const updatedData = [...timesheetData];
    updatedData[index][day] = value;
    setTimesheetData(updatedData);
    localStorage.setItem(`timesheet_${weekKey}`, JSON.stringify(updatedData));
    calculateSummary(updatedData);
  };

  // Function to edit row
  const editRow = (index) => {
    const row = timesheetData[index];
    setNewTask({ ...row });
    deleteRow(index);
  };

  // Function to delete row
  const deleteRow = (index) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    const updatedData = [...timesheetData];
    updatedData.splice(index, 1);
    setTimesheetData(updatedData);
    localStorage.setItem(`timesheet_${weekKey}`, JSON.stringify(updatedData));
    calculateSummary(updatedData);
  };

  // Function to duplicate row
  const duplicateRow = (index) => {
    const originalRow = timesheetData[index];
    const duplicatedRow = {
      ...originalRow,
      id: Date.now(),
      description: originalRow.description + " (Copy)",
    };

    const updatedData = [...timesheetData, duplicatedRow];
    setTimesheetData(updatedData);
    localStorage.setItem(`timesheet_${weekKey}`, JSON.stringify(updatedData));
    calculateSummary(updatedData);
  };

  // Function to save as template
  const saveAsTemplate = async () => {
    if (timesheetData.length === 0) {
      alert("No data to save as template. Add some tasks first.");
      return;
    }

    const templateName = window.prompt("Enter a name for this template:");
    if (!templateName) return;

    try {
      const supabase = await getSupabase();

      // Prepare template data for database
      const templateData = {
        name: templateName,
        tasks: timesheetData.map((row) => ({
          description: row.description,
          project: row.project,
          mon: row.mon || 0,
          tue: row.tue || 0,
          wed: row.wed || 0,
          thu: row.thu || 0,
          fri: row.fri || 0,
          sat: row.sat || 0,
          sun: row.sun || 0,
        })),
      };

      // Insert into database
      const { data, error } = await supabase
        .from("timesheet_templates")
        .insert([templateData])
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Update local state
      const updatedTemplates = [...templates, data];
      setTemplates(updatedTemplates);

      alert(`Template "${templateName}" saved successfully!`);
    } catch (error) {
      console.error("[TimesheetPage] Error saving template:", error);
      alert(`Failed to save template: ${error.message}`);
    }
  };

  // Function to apply template
  const applyTemplate = (index) => {
    const template = templates[index];
    if (!template) return;

    if (
      window.confirm(
        `Apply template "${template.name}"? This will replace current week data.`
      )
    ) {
      const templateData = template.tasks.map((task) => ({
        ...task,
        id: Date.now() + Math.random(),
      }));

      setTimesheetData(templateData);
      localStorage.setItem(
        `timesheet_${weekKey}`,
        JSON.stringify(templateData)
      );
      calculateSummary(templateData);
      alert(`Template "${template.name}" applied successfully!`);
    }
  };

  // Function to delete template
  const deleteTemplate = async (index) => {
    const template = templates[index];
    if (!template) return;

    if (
      window.confirm(
        `Delete template "${template.name}"? This action cannot be undone.`
      )
    ) {
      try {
        const supabase = await getSupabase();

        // Delete from database if it has an ID (is from database)
        if (template.id) {
          const { error } = await supabase
            .from("timesheet_templates")
            .delete()
            .eq("id", template.id);

          if (error) {
            throw error;
          }
        }

        // Update local state
        const updatedTemplates = [...templates];
        updatedTemplates.splice(index, 1);
        setTemplates(updatedTemplates);

        alert(`Template "${template.name}" deleted.`);
      } catch (error) {
        console.error("[TimesheetPage] Error deleting template:", error);
        alert(`Failed to delete template: ${error.message}`);
      }
    }
  };

  // Function to create template from modal
  const createTemplate = async () => {
    if (!newTemplateName.trim()) {
      alert("Please enter a template name.");
      return;
    }

    if (timesheetData.length === 0) {
      alert(
        "No data to save as template. Add some tasks to the current week first."
      );
      return;
    }

    try {
      const supabase = await getSupabase();

      // Prepare template data for database
      const templateData = {
        name: newTemplateName,
        tasks: timesheetData.map((row) => ({
          description: row.description,
          project: row.project,
          mon: row.mon || 0,
          tue: row.tue || 0,
          wed: row.wed || 0,
          thu: row.thu || 0,
          fri: row.fri || 0,
          sat: row.sat || 0,
          sun: row.sun || 0,
        })),
      };

      // Insert into database
      const { data, error } = await supabase
        .from("timesheet_templates")
        .insert([templateData])
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Update local state
      const updatedTemplates = [...templates, data];
      setTemplates(updatedTemplates);

      setNewTemplateName("");
      setShowTemplateModal(false);
      alert(`Template "${newTemplateName}" created successfully!`);
    } catch (error) {
      console.error("[TimesheetPage] Error creating template:", error);
      alert(`Failed to create template: ${error.message}`);
    }
  };

  // Function to clear week
  const clearWeek = () => {
    if (
      window.confirm(
        "Clear all tasks for this week? This action cannot be undone."
      )
    ) {
      setTimesheetData([]);
      localStorage.removeItem(`timesheet_${weekKey}`);
      calculateSummary([]);
      alert("Week cleared successfully!");
    }
  };

  // Function to save current timesheet data as draft
  const saveTimesheet = async () => {
    if (timesheetData.length === 0) {
      alert("No data to save. Add some tasks first.");
      return;
    }

    if (!weekKey) {
      alert("Please select a week to save.");
      return;
    }

    try {
      const supabase = await getSupabase();
      
      // Calculate total hours
      const totalHours = timesheetData.reduce((total, row) => {
        const rowTotal = 
          (parseFloat(row.mon) || 0) +
          (parseFloat(row.tue) || 0) +
          (parseFloat(row.wed) || 0) +
          (parseFloat(row.thu) || 0) +
          (parseFloat(row.fri) || 0) +
          (parseFloat(row.sat) || 0) +
          (parseFloat(row.sun) || 0);
        return total + rowTotal;
      }, 0);

      // Prepare data for saving
      const saveData = {
        weekKey: weekKey,
        tasks: timesheetData,
        totalHours: totalHours,
        status: "draft"
      };

      // Save to localStorage as backup
      localStorage.setItem(`timesheet_${weekKey}`, JSON.stringify(timesheetData));
      
      // Save to Supabase as draft
      const { data: existingSubmission, error: existingError } = await supabase
        .from("timesheet_submissions")
        .select("id")
        .eq("user_id", getValidUserId())
        .eq("week_key", weekKey)
        .single();

      let result;
      if (existingSubmission) {
        // Update existing draft
        const { data, error } = await supabase
          .from("timesheet_submissions")
          .update({
            tasks: timesheetData,
            total_hours: totalHours,
            status: "draft",
            updated_at: new Date().toISOString()
          })
          .eq("id", existingSubmission.id)
          .select()
          .single();

        if (error) throw error;
        result = data;
      } else {
        // Create new draft
        const { week_start_date, week_end_date } = await getWeekDates(weekKey);
        
        const { data, error } = await supabase
          .from("timesheet_submissions")
          .insert([{
            user_id: getValidUserId(),
            week_key: weekKey,
            week_start_date: week_start_date,
            week_end_date: week_end_date,
            tasks: timesheetData,
            total_hours: totalHours,
            status: "draft"
          }])
          .select()
          .single();

        if (error) throw error;
        result = data;
      }

      alert(`Timesheet for week ${weekKey} saved successfully!`);
      
    } catch (error) {
      console.error("[TimesheetPage] Error saving timesheet:", error);
      alert(`Failed to save timesheet: ${error.message}`);
    }
  };

  // Function to get week dates from week key
  const getWeekDates = async (weekKey) => {
    // Parse week key format: YYYY-WXX (e.g., 2025-W34)
    const [year, weekStr] = weekKey.split('-W');
    const week = parseInt(weekStr);
    
    // Get the start date of the week (Monday)
    const simple = new Date(year, 0, 1 + (week - 1) * 7);
    const dow = simple.getDay();
    const monday = simple;
    if (dow <= 1) {
      monday.setDate(simple.getDate() - simple.getDay() + 1);
    } else {
      monday.setDate(simple.getDate() + (8 - simple.getDay()) % 7);
    }
    
    // Get the end date of the week (Sunday)
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    
    return {
      week_start_date: monday,
      week_end_date: sunday
    };
  };

  // Function to submit timesheet for approval
  const submitTimesheet = async () => {
    console.log("[TimesheetPage] ==================== SUBMIT TIMESHEET START ====================");
    console.log("[TimesheetPage] Submit function called at:", new Date().toISOString());
    console.log("[TimesheetPage] Current path:", window.location.pathname);
    console.log("[TimesheetPage] Current user ID:", window.currentUserId || "guest");

    // Initial validation
    console.log("[TimesheetPage] Validating submission data...");
    console.log("[TimesheetPage] Timesheet data length:", timesheetData.length);
    console.log("[TimesheetPage] Week key:", weekKey);
    console.log("[TimesheetPage] Timesheet data:", JSON.stringify(timesheetData, null, 2));

    if (timesheetData.length === 0) {
      console.error("[TimesheetPage] VALIDATION FAILED: No timesheet data");
      alert("No data to submit. Add some tasks first.");
      return;
    }

    if (!weekKey) {
      console.error("[TimesheetPage] VALIDATION FAILED: No week key");
      alert("Please select a week to submit.");
      return;
    }

    console.log("[TimesheetPage] Initial validation passed");

    const confirmSubmit = window.confirm(
      `Submit timesheet for week ${weekKey} for approval?`
    );
    if (!confirmSubmit) {
      console.log("[TimesheetPage] User cancelled submission");
      return;
    }

    console.log("[TimesheetPage] User confirmed submission, proceeding...");

    try {
      console.log("[TimesheetPage] Setting submission state to loading...");
      setIsSubmitting(true);
      
      console.log("[TimesheetPage] Getting Supabase client...");
      const supabase = await getSupabase();
      console.log("[TimesheetPage] Supabase client obtained successfully");
      
      // Calculate total hours
      console.log("[TimesheetPage] Calculating total hours...");
      const totalHours = timesheetData.reduce((total, row, index) => {
        const rowTotal = 
          (parseFloat(row.mon) || 0) +
          (parseFloat(row.tue) || 0) +
          (parseFloat(row.wed) || 0) +
          (parseFloat(row.thu) || 0) +
          (parseFloat(row.fri) || 0) +
          (parseFloat(row.sat) || 0) +
          (parseFloat(row.sun) || 0);
        console.log(`[TimesheetPage] Row ${index} (${row.description}) total hours:`, rowTotal);
        return total + rowTotal;
      }, 0);

      console.log("[TimesheetPage] Total calculated hours:", totalHours);

      // Prepare submission payload
      const submissionPayload = {
        weekKey: weekKey,
        tasks: timesheetData,
        totalHours: totalHours,
        userId: window.currentUserId || "guest",
        timestamp: new Date().toISOString()
      };
      
      console.log("[TimesheetPage] Submission payload prepared:", JSON.stringify(submissionPayload, null, 2));

      let submissionResult = null;

      // Try to submit to backend API first
      console.log("[TimesheetPage] ============ ATTEMPTING API SUBMISSION ============");
      try {
        console.log("[TimesheetPage] Preparing API request...");
        console.log("[TimesheetPage] API endpoint: /api/timesheet/submit");
        console.log("[TimesheetPage] Request method: POST");
        console.log("[TimesheetPage] Request headers: Content-Type: application/json");
        console.log("[TimesheetPage] Request body:", JSON.stringify({
          weekKey: weekKey,
          tasks: timesheetData,
          totalHours: totalHours,
        }, null, 2));

        console.log("[TimesheetPage] Making API request...");
        const response = await fetch("/api/timesheet/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-User-ID": getValidUserId(), // Send guest user ID in header
          },
          body: JSON.stringify({
            weekKey: weekKey,
            tasks: timesheetData,
            totalHours: totalHours,
          }),
        });

        console.log("[TimesheetPage] API response received:");
        console.log("[TimesheetPage] Response status:", response.status);
        console.log("[TimesheetPage] Response status text:", response.statusText);
        console.log("[TimesheetPage] Response ok:", response.ok);
        console.log("[TimesheetPage] Response headers:", Object.fromEntries(response.headers.entries()));

        console.log("[TimesheetPage] Parsing JSON response...");
        const result = await response.json();
        console.log("[TimesheetPage] Parsed API response:", JSON.stringify(result, null, 2));
        
        if (response.ok && result.ok) {
          submissionResult = result.submission;
          console.log("[TimesheetPage] ✅ API SUBMISSION SUCCESSFUL");
          console.log("[TimesheetPage] Submission result:", JSON.stringify(submissionResult, null, 2));
        } else {
          const errorMsg = result.error || `API submission failed with status ${response.status}`;
          console.error("[TimesheetPage] ❌ API SUBMISSION FAILED:", errorMsg);
          throw new Error(errorMsg);
        }
      } catch (apiError) {
        console.error("[TimesheetPage] ❌ API SUBMISSION ERROR CAUGHT:");
        console.error("[TimesheetPage] Error name:", apiError.name);
        console.error("[TimesheetPage] Error message:", apiError.message);
        console.error("[TimesheetPage] Error stack:", apiError.stack);
        console.warn("[TimesheetPage] API submission failed, trying direct Supabase fallback...");
        
        // Fallback to direct Supabase submission
        console.log("[TimesheetPage] ============ ATTEMPTING SUPABASE FALLBACK ============");
        try {
          console.log("[TimesheetPage] Getting week dates for:", weekKey);
          const { week_start_date, week_end_date } = await getWeekDates(weekKey);
          console.log("[TimesheetPage] Week start date:", week_start_date);
          console.log("[TimesheetPage] Week end date:", week_end_date);
          
          // Check if submission already exists
          console.log("[TimesheetPage] Checking for existing submission...");
          console.log("[TimesheetPage] Query: user_id =", window.currentUserId || "guest", ", week_key =", weekKey);
          
          const { data: existingSubmission, error: checkError } = await supabase
            .from("timesheet_submissions")
            .select("id, status")
            .eq("user_id", getValidUserId())
            .eq("week_key", weekKey)
            .single();

          console.log("[TimesheetPage] Existing submission query result:");
          console.log("[TimesheetPage] Data:", existingSubmission);
          console.log("[TimesheetPage] Error:", checkError);

          if (checkError && !checkError.message.includes("No rows")) {
            console.error("[TimesheetPage] Error checking for existing submission:", checkError);
            throw checkError;
          }

          if (existingSubmission) {
            console.log("[TimesheetPage] Found existing submission:", existingSubmission);
            console.log("[TimesheetPage] Existing submission status:", existingSubmission.status);
            
            if (existingSubmission.status === "submitted" || existingSubmission.status === "approved") {
              const errorMsg = "Timesheet for this week has already been submitted";
              console.error("[TimesheetPage] ❌ SUBMISSION BLOCKED:", errorMsg);
              throw new Error(errorMsg);
            }
            
            console.log("[TimesheetPage] Updating existing submission to submitted status...");
            const updateData = {
              tasks: timesheetData,
              total_hours: totalHours,
              status: "submitted",
              submitted_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
            console.log("[TimesheetPage] Update data:", JSON.stringify(updateData, null, 2));

            // Update existing submission to submitted status
            const { data, error: updateError } = await supabase
              .from("timesheet_submissions")
              .update(updateData)
              .eq("id", existingSubmission.id)
              .select()
              .single();

            console.log("[TimesheetPage] Update result:");
            console.log("[TimesheetPage] Data:", data);
            console.log("[TimesheetPage] Error:", updateError);

            if (updateError) {
              console.error("[TimesheetPage] Error updating submission:", updateError);
              throw updateError;
            }
            submissionResult = data;
            console.log("[TimesheetPage] ✅ EXISTING SUBMISSION UPDATED SUCCESSFULLY");
          } else {
            console.log("[TimesheetPage] No existing submission found, creating new submission...");
            const insertData = {
              user_id: getValidUserId(),
              week_key: weekKey,
              week_start_date: week_start_date,
              week_end_date: week_end_date,
              tasks: timesheetData,
              total_hours: totalHours,
              status: "submitted",
              submitted_at: new Date().toISOString()
            };
            console.log("[TimesheetPage] Insert data:", JSON.stringify(insertData, null, 2));

            // Create new submission
            const { data, error: insertError } = await supabase
              .from("timesheet_submissions")
              .insert([insertData])
              .select()
              .single();

            console.log("[TimesheetPage] Insert result:");
            console.log("[TimesheetPage] Data:", data);
            console.log("[TimesheetPage] Error:", insertError);

            if (insertError) {
              console.error("[TimesheetPage] Error creating new submission:", insertError);
              throw insertError;
            }
            submissionResult = data;
            console.log("[TimesheetPage] ✅ NEW SUBMISSION CREATED SUCCESSFULLY");
          }
          
          console.log("[TimesheetPage] ✅ SUPABASE FALLBACK SUCCESSFUL");
          console.log("[TimesheetPage] Final submission result:", JSON.stringify(submissionResult, null, 2));
        } catch (supabaseError) {
          console.error("[TimesheetPage] ❌ SUPABASE FALLBACK FAILED:");
          console.error("[TimesheetPage] Error name:", supabaseError.name);
          console.error("[TimesheetPage] Error message:", supabaseError.message);
          console.error("[TimesheetPage] Error stack:", supabaseError.stack);
          console.error("[TimesheetPage] Both API and direct submission failed");
          throw new Error(`Both API and direct submission failed: ${supabaseError.message}`);
        }
      }

      console.log("[TimesheetPage] ============ SUBMISSION COMPLETED SUCCESSFULLY ============");
      console.log("[TimesheetPage] Final result:", JSON.stringify(submissionResult, null, 2));
      
      alert(`Timesheet for week ${weekKey} submitted successfully for approval!`);
      
      // Clear the current timesheet data from the compilation area
      console.log("[TimesheetPage] Clearing current timesheet data...");
      setTimesheetData([]);
      localStorage.removeItem(`timesheet_${weekKey}`);
      calculateSummary([]);
      
      // Update current submission status
      console.log("[TimesheetPage] Updating current submission state...");
      setCurrentSubmission(submissionResult);
      
      // Refresh submissions list to show the newly submitted timesheet
      console.log("[TimesheetPage] Refreshing submissions list...");
      fetchSubmissions();
      
      console.log("[TimesheetPage] ✅ ALL POST-SUBMISSION TASKS COMPLETED");
      
    } catch (error) {
      console.error("[TimesheetPage] ==================== SUBMISSION FAILED ====================");
      console.error("[TimesheetPage] Final error caught:");
      console.error("[TimesheetPage] Raw error object:", error);
      console.error("[TimesheetPage] Error type:", typeof error);
      console.error("[TimesheetPage] Error constructor:", error?.constructor?.name);
      console.error("[TimesheetPage] Error name:", error?.name);
      console.error("[TimesheetPage] Error message:", error?.message);
      console.error("[TimesheetPage] Error stack:", error?.stack);
      console.error("[TimesheetPage] Error stringified:", JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
      
      // Enhanced error message handling
      let errorMessage = "Unknown error occurred";
      if (error) {
        if (typeof error === 'string') {
          errorMessage = error;
        } else if (error.message) {
          errorMessage = error.message;
        } else if (error.toString && typeof error.toString === 'function') {
          errorMessage = error.toString();
        } else {
          errorMessage = `Error object: ${JSON.stringify(error, Object.getOwnPropertyNames(error))}`;
        }
      }
      
      console.error("[TimesheetPage] Final processed error message:", errorMessage);
      alert(`Failed to submit timesheet: ${errorMessage}`);
    } finally {
      console.log("[TimesheetPage] Cleaning up - setting isSubmitting to false...");
      setIsSubmitting(false);
      console.log("[TimesheetPage] ==================== SUBMIT TIMESHEET END ====================");
    }
  };

  // Function to fetch previous submissions
  const fetchSubmissions = async () => {
    try {
      // Try to fetch from backend API first
      try {
        const response = await fetch("/api/timesheet/submissions", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "X-User-ID": getValidUserId(), // Send guest user ID in header
          },
        });

        if (response.ok) {
          const result = await response.json();
          if (result.ok) {
            setSubmissions(result.submissions);
            return;
          }
        }
        console.warn("[TimesheetPage] API fetch failed, trying direct Supabase");
      } catch (apiError) {
        console.warn("[TimesheetPage] API fetch error:", apiError.message);
      }
      
      // Fallback to direct Supabase query
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from("timesheet_submissions")
        .select("*")
        .eq("user_id", window.currentUserId || "guest")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("[TimesheetPage] Supabase fetch error:", error);
      } else {
        setSubmissions(data || []);
      }
    } catch (error) {
      console.error("[TimesheetPage] Error fetching submissions:", error);
      setSubmissions([]);
    }
  };

  // Function to export timesheet
  const exportTimesheet = () => {
    if (timesheetData.length === 0) {
      alert("No data to export for this week.");
      return;
    }

    const csvContent = [
      [
        "Task Description",
        "Project",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
        "Total Hours",
      ],
      ...timesheetData.map((row) => {
        const totalHours =
          (parseFloat(row.mon) || 0) +
          (parseFloat(row.tue) || 0) +
          (parseFloat(row.wed) || 0) +
          (parseFloat(row.thu) || 0) +
          (parseFloat(row.fri) || 0) +
          (parseFloat(row.sat) || 0) +
          (parseFloat(row.sun) || 0);
        const project = projects.find((p) => p.id === row.project);
        const projectName = project ? project.name : row.project;
        return [
          row.description.replace(/,/g, ";"),
          projectName.replace(/,/g, ";"),
          row.mon || 0,
          row.tue || 0,
          row.wed || 0,
          row.thu || 0,
          row.fri || 0,
          row.sat || 0,
          row.sun || 0,
          totalHours.toFixed(2),
        ];
      }),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `timesheet-${weekKey}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Template List Component
  const TemplateList = ({
    templates,
    onApply,
    onEdit,
    onDelete,
    showEdit = true,
  }) => (
    <>
      {templates.length === 0 ? (
        <p
          style={{
            color: "#666",
            textAlign: "center",
            padding: "20px",
          }}
        >
          No templates available.
        </p>
      ) : (
        templates.map((template, index) => (
          <div
            key={index}
            className="template-item"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "12px",
              border: "1px solid rgba(255, 165, 0, 0.3)",
              borderRadius: "6px",
              marginBottom: "10px",
              background: "rgba(255, 255, 255, 0.9)",
            }}
          >
            <div className="template-info" style={{ flex: 1 }}>
              <h4
                style={{
                  fontSize: "14px",
                  marginBottom: "4px",
                  color: "#000000",
                }}
              >
                {template.name}
              </h4>
              <p style={{ fontSize: "12px", color: "#666" }}>
                {template.tasks?.length || 0} tasks • Created{" "}
                {template.created
                  ? new Date(template.created).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
            <div
              className="template-actions"
              style={{ display: "flex", gap: "8px" }}
            >
              <Button
                variant="primary"
                size="sm"
                onClick={() => onApply(index)}
                style={{
                  background: "#ffa500",
                  color: "#000000",
                  border: "1px solid #ffa500",
                  padding: "8px 12px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  fontWeight: "600",
                  minWidth: "60px",
                }}
              >
                Apply
              </Button>
              {showEdit && (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onEdit(index)}
                    style={{
                      background: "rgba(255, 255, 255, 0.9)",
                      border: "1px solid #ffa500",
                      color: "#000000",
                      padding: "8px 12px",
                      borderRadius: "4px",
                      fontSize: "12px",
                      fontWeight: "600",
                      minWidth: "60px",
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => onDelete(index)}
                    style={{
                      background: "#ffcccb",
                      border: "1px solid #ff6b6b",
                      color: "#000000",
                      padding: "8px 12px",
                      borderRadius: "4px",
                      fontSize: "12px",
                      fontWeight: "600",
                      minWidth: "60px",
                    }}
                  >
                    Delete
                  </Button>
                </>
              )}
            </div>
          </div>
        ))
      )}
    </>
  );

  return (
    <div className="timesheet-post-award-page">
      {/* Fixed background image */}
      <div
        className="page-background"
        style={{
          backgroundImage: 'url("/assets/default/00106.png")',
          backgroundSize: "cover",
          backgroundPosition: "center bottom",
          backgroundRepeat: "no-repeat",
          backgroundAttachment: "fixed",
          zIndex: -1,
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
        }}
      />

      {/* Content wrapper */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Accordion Component */}
          <div id="accordion-container">
            <AccordionProvider>
              <AccordionComponent settingsManager={settingsManager} />
            </AccordionProvider>
          </div>

          <div
            className="timesheet-container"
            style={{ maxWidth: "1400px", margin: "0 auto", padding: "20px" }}
          >
            {/* Header */}
            <div
              className="timesheet-header"
              style={{
                background: "rgba(255, 255, 255, 0.9)",
                color: "#000000",
                padding: "25px",
                borderRadius: "12px",
                marginBottom: "30px",
                boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
                border: "1px solid #ffa500",
                backdropFilter: "blur(5px)",
              }}
            >
              <h1
                style={{
                  fontSize: "2.5rem",
                  marginBottom: "10px",
                  fontWeight: "700",
                }}
              >
                🕒 Weekly Timesheet
              </h1>
              <p style={{ fontSize: "1.1rem", opacity: "0.9" }}>
                Track your project hours across the week with templates and easy
                management
              </p>
            </div>

            {/* Controls Section */}
            <div
              className="controls-section"
              style={{
                background: "rgba(248, 249, 250, 0.9)",
                padding: "20px",
                borderRadius: "12px",
                marginBottom: "25px",
                border: "1px solid #ffa500",
                backdropFilter: "blur(5px)",
              }}
            >
              <div
                className="week-selector"
                style={{
                  display: "flex",
                  gap: "15px",
                  alignItems: "center",
                  marginBottom: "20px",
                  flexWrap: "wrap",
                }}
              >
                <label htmlFor="week-selector">
                  <strong>Week:</strong>
                </label>
                <Form.Control
                  type="week"
                  id="week-selector"
                  value={weekKey}
                  onChange={(e) => setWeekKey(e.target.value)}
                  style={{ maxWidth: "200px" }}
                />
                <Button
                  variant="primary"
                  onClick={goToCurrentWeek}
                  style={{
                    background: "#ffa500",
                    color: "#000000",
                    border: "1px solid #ffa500",
                    padding: "12px 24px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                >
                  Current Week
                </Button>
                <Button
                  variant="secondary"
                  onClick={exportTimesheet}
                  style={{
                    background: "rgba(255, 255, 255, 0.9)",
                    border: "1px solid #ffa500",
                    color: "#000000",
                    padding: "12px 24px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                >
                  Export CSV
                </Button>
              </div>

              <div
                className="template-controls"
                style={{
                  display: "flex",
                  gap: "10px",
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <Button
                  variant="primary"
                  onClick={submitTimesheet}
                  disabled={isSubmitting || timesheetData.length === 0}
                  style={{
                    background: "#4CAF50",
                    color: "#000000",
                    border: "1px solid #4CAF50",
                    padding: "12px 20px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: isSubmitting ? "not-allowed" : "pointer",
                    opacity: isSubmitting ? 0.7 : 1,
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        style={{ marginRight: "8px" }}
                      />
                      Submitting...
                    </>
                  ) : (
                    "💾 Submit for Approval"
                  )}
                </Button>
                <Button
                  variant="secondary"
                  onClick={saveTimesheet}
                  style={{
                    background: "#ffa500", // Light orange background
                    color: "#000000", // Black text
                    border: "1px solid #ffa500",
                    padding: "12px 20px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                >
                  💾 Save Draft
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setShowTemplateModal(true)}
                  style={{
                    background: "rgba(255, 255, 255, 0.9)",
                    border: "1px solid #ffa500",
                    color: "#000000",
                    padding: "12px 20px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                >
                  📋 Manage Templates
                </Button>
                <Button
                  variant="secondary"
                  onClick={saveAsTemplate}
                  style={{
                    background: "rgba(255, 255, 255, 0.9)",
                    border: "1px solid #ffa500",
                    color: "#000000",
                    padding: "12px 20px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                >
                  💾 Save as Template
                </Button>
                <Button
                  variant="secondary"
                  onClick={clearWeek}
                  style={{
                    background: "rgba(255, 255, 255, 0.9)",
                    border: "1px solid #ffa500",
                    color: "#000000",
                    padding: "12px 20px",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                >
                  🗑️ Clear Week
                </Button>
              </div>
            </div>

            {/* 8-Column Timesheet Grid */}
            <div
              className="timesheet-grid"
              style={{
                background: "rgba(255, 255, 255, 0.95)",
                borderRadius: "12px",
                overflow: "hidden",
                boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
                border: "1px solid #ffa500",
                marginBottom: "30px",
                backdropFilter: "blur(10px)",
              }}
            >
              <div
                className="grid-header"
                style={{
                  background: "rgba(255, 165, 0, 0.1)",
                  color: "#000000",
                  display: "grid",
                  gridTemplateColumns: "2fr repeat(7, 1fr) 1fr",
                  fontWeight: "700",
                  fontSize: "14px",
                  borderBottom: "2px solid #ffa500",
                }}
              >
                <div
                  className="header-cell"
                  style={{
                    padding: "15px 10px",
                    textAlign: "left",
                    paddingLeft: "20px",
                    borderRight: "1px solid #ffa500",
                  }}
                >
                  Task Description
                </div>
                <div
                  className="header-cell"
                  style={{
                    padding: "15px 10px",
                    textAlign: "center",
                    borderRight: "1px solid #ffa500",
                  }}
                >
                  Mon
                </div>
                <div
                  className="header-cell"
                  style={{
                    padding: "15px 10px",
                    textAlign: "center",
                    borderRight: "1px solid #ffa500",
                  }}
                >
                  Tue
                </div>
                <div
                  className="header-cell"
                  style={{
                    padding: "15px 10px",
                    textAlign: "center",
                    borderRight: "1px solid #ffa500",
                  }}
                >
                  Wed
                </div>
                <div
                  className="header-cell"
                  style={{
                    padding: "15px 10px",
                    textAlign: "center",
                    borderRight: "1px solid #ffa500",
                  }}
                >
                  Thu
                </div>
                <div
                  className="header-cell"
                  style={{
                    padding: "15px 10px",
                    textAlign: "center",
                    borderRight: "1px solid #ffa500",
                  }}
                >
                  Fri
                </div>
                <div
                  className="header-cell"
                  style={{
                    padding: "15px 10px",
                    textAlign: "center",
                    borderRight: "1px solid #ffa500",
                  }}
                >
                  Sat
                </div>
                <div
                  className="header-cell"
                  style={{
                    padding: "15px 10px",
                    textAlign: "center",
                    borderRight: "1px solid #ffa500",
                  }}
                >
                  Sun
                </div>
                <div
                  className="header-cell"
                  style={{
                    padding: "15px 10px",
                    textAlign: "center",
                    fontWeight: "700",
                  }}
                >
                  Total
                </div>
              </div>

              <div
                className="grid-body"
                style={{ maxHeight: "500px", overflowY: "auto" }}
              >
                {timesheetData.length === 0 ? (
                  <div
                    style={{
                      padding: "40px",
                      textAlign: "center",
                      color: "#666",
                      gridColumn: "1 / -1",
                    }}
                  >
                    No tasks for this week. Add your first task below! 👇
                  </div>
                ) : (
                  timesheetData.map((row, index) => {
                    const totalHours =
                      (parseFloat(row.mon) || 0) +
                      (parseFloat(row.tue) || 0) +
                      (parseFloat(row.wed) || 0) +
                      (parseFloat(row.thu) || 0) +
                      (parseFloat(row.fri) || 0) +
                      (parseFloat(row.sat) || 0) +
                      (parseFloat(row.sun) || 0);
                    return (
                      <div
                        key={row.id}
                        className="timesheet-row"
                        style={{
                          display: "grid",
                          gridTemplateColumns: "2fr repeat(7, 1fr) 1fr",
                          borderBottom: "1px solid rgba(255, 165, 0, 0.3)",
                          background:
                            index % 2 === 0
                              ? "rgba(255, 255, 255, 0.8)"
                              : "rgba(255, 165, 0, 0.05)",
                        }}
                      >
                        <div
                          className="grid-cell description-cell"
                          style={{
                            padding: "12px 10px",
                            borderRight: "1px solid rgba(255, 165, 0, 0.3)",
                            display: "flex",
                            alignItems: "center",
                            paddingLeft: "20px",
                            fontWeight: "600",
                            flexDirection: "column",
                            alignItems: "flex-start",
                          }}
                        >
                          <div
                            className="task-description"
                            style={{ fontWeight: "600", marginBottom: "4px" }}
                          >
                            {row.description}
                          </div>
                          <div
                            className="task-project"
                            style={{ fontSize: "12px", color: "#666" }}
                          >
                            {(() => {
                              const project = projects.find(
                                (p) => p.id === row.project
                              );
                              return project ? project.name : row.project;
                            })()}
                          </div>
                          <div
                            className="row-actions"
                            style={{
                              display: "flex",
                              gap: "5px",
                              marginTop: "5px",
                            }}
                          >
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => editRow(index)}
                              style={{
                                padding: "8px 12px",
                                fontSize: "12px",
                                borderRadius: "4px",
                                border: "1px solid #007bff",
                                color: "#007bff",
                                background: "#ffffff",
                                minWidth: "60px",
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => deleteRow(index)}
                              style={{
                                padding: "8px 12px",
                                fontSize: "12px",
                                borderRadius: "4px",
                                border: "1px solid #ff6b6b",
                                color: "#000000",
                                background: "#ffcccb",
                                minWidth: "60px",
                              }}
                            >
                              Delete
                            </Button>
                            <Button
                              variant="outline-info"
                              size="sm"
                              onClick={() => duplicateRow(index)}
                              style={{
                                padding: "8px 12px",
                                fontSize: "12px",
                                borderRadius: "4px",
                                border: "1px solid #4a90e2",
                                color: "#000000",
                                background: "#e6f3ff",
                                minWidth: "60px",
                              }}
                            >
                              Copy
                            </Button>
                          </div>
                        </div>
                        <div
                          className="grid-cell"
                          style={{
                            padding: "12px 10px",
                            borderRight: "1px solid rgba(255, 165, 0, 0.3)",
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <Form.Control
                            type="number"
                            value={row.mon || ""}
                            onChange={(e) =>
                              updateHours(index, "mon", e.target.value)
                            }
                            min="0"
                            max="24"
                            step="0.25"
                            style={{
                              width: "70px",
                              padding: "8px 6px",
                              textAlign: "center",
                              border: "1px solid #ced4da",
                              borderRadius: "4px",
                              fontSize: "14px",
                              minHeight: "38px",
                            }}
                          />
                        </div>
                        <div
                          className="grid-cell"
                          style={{
                            padding: "12px 10px",
                            borderRight: "1px solid rgba(255, 165, 0, 0.3)",
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <Form.Control
                            type="number"
                            value={row.tue || ""}
                            onChange={(e) =>
                              updateHours(index, "tue", e.target.value)
                            }
                            min="0"
                            max="24"
                            step="0.25"
                            style={{
                              width: "70px",
                              padding: "8px 6px",
                              textAlign: "center",
                              border: "1px solid #ced4da",
                              borderRadius: "4px",
                              fontSize: "14px",
                              minHeight: "38px",
                            }}
                          />
                        </div>
                        <div
                          className="grid-cell"
                          style={{
                            padding: "12px 10px",
                            borderRight: "1px solid rgba(255, 165, 0, 0.3)",
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <Form.Control
                            type="number"
                            value={row.wed || ""}
                            onChange={(e) =>
                              updateHours(index, "wed", e.target.value)
                            }
                            min="0"
                            max="24"
                            step="0.25"
                            style={{
                              width: "70px",
                              padding: "8px 6px",
                              textAlign: "center",
                              border: "1px solid #ced4da",
                              borderRadius: "4px",
                              fontSize: "14px",
                              minHeight: "38px",
                            }}
                          />
                        </div>
                        <div
                          className="grid-cell"
                          style={{
                            padding: "12px 10px",
                            borderRight: "1px solid rgba(255, 165, 0, 0.3)",
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <Form.Control
                            type="number"
                            value={row.thu || ""}
                            onChange={(e) =>
                              updateHours(index, "thu", e.target.value)
                            }
                            min="0"
                            max="24"
                            step="0.25"
                            style={{
                              width: "70px",
                              padding: "8px 6px",
                              textAlign: "center",
                              border: "1px solid #ced4da",
                              borderRadius: "4px",
                              fontSize: "14px",
                              minHeight: "38px",
                            }}
                          />
                        </div>
                        <div
                          className="grid-cell"
                          style={{
                            padding: "12px 10px",
                            borderRight: "1px solid rgba(255, 165, 0, 0.3)",
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <Form.Control
                            type="number"
                            value={row.fri || ""}
                            onChange={(e) =>
                              updateHours(index, "fri", e.target.value)
                            }
                            min="0"
                            max="24"
                            step="0.25"
                            style={{
                              width: "70px",
                              padding: "8px 6px",
                              textAlign: "center",
                              border: "1px solid #ced4da",
                              borderRadius: "4px",
                              fontSize: "14px",
                              minHeight: "38px",
                            }}
                          />
                        </div>
                        <div
                          className="grid-cell"
                          style={{
                            padding: "12px 10px",
                            borderRight: "1px solid rgba(255, 165, 0, 0.3)",
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <Form.Control
                            type="number"
                            value={row.sat || ""}
                            onChange={(e) =>
                              updateHours(index, "sat", e.target.value)
                            }
                            min="0"
                            max="24"
                            step="0.25"
                            style={{
                              width: "70px",
                              padding: "8px 6px",
                              textAlign: "center",
                              border: "1px solid #ced4da",
                              borderRadius: "4px",
                              fontSize: "14px",
                              minHeight: "38px",
                            }}
                          />
                        </div>
                        <div
                          className="grid-cell"
                          style={{
                            padding: "12px 10px",
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <Form.Control
                            type="number"
                            value={row.sun || ""}
                            onChange={(e) =>
                              updateHours(index, "sun", e.target.value)
                            }
                            min="0"
                            max="24"
                            step="0.25"
                            style={{
                              width: "70px",
                              padding: "8px 6px",
                              textAlign: "center",
                              border: "1px solid #ced4da",
                              borderRadius: "4px",
                              fontSize: "14px",
                              minHeight: "38px",
                            }}
                          />
                        </div>
                        <div
                          className="grid-cell"
                          style={{
                            padding: "12px 10px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: "600",
                          }}
                        >
                          {totalHours.toFixed(1)}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Add New Row Form */}
              <div
                className="add-row-form"
                style={{
                  background: "rgba(255, 165, 0, 0.1)",
                  padding: "15px",
                  borderTop: "1px solid #ffa500",
                }}
              >
                <div
                  className="new-row-grid"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "2fr repeat(7, 1fr)",
                    gap: "10px",
                    alignItems: "end",
                  }}
                >
                  <div
                    className="form-group"
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <Form.Label
                      style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        marginBottom: "4px",
                        color: "#000000",
                      }}
                    >
                      Project
                    </Form.Label>
                    <Form.Select
                      value={newTask.project}
                      onChange={(e) => {
                        console.log(
                          "[TimesheetPage] Project dropdown onChange triggered, selected value:",
                          e.target.value
                        );
                        const selectedProjectId = e.target.value;
                        const selectedProject = projects.find(
                          (p) => p.id === selectedProjectId
                        );
                        console.log(
                          "[TimesheetPage] Found selected project:",
                          selectedProject
                        );
                        setNewTask({
                          ...newTask,
                          project: selectedProjectId, // Store the project ID, not the name
                        });
                        setSelectedProject(selectedProjectId);
                        console.log(
                          "[TimesheetPage] Updated newTask.project to:",
                          selectedProjectId
                        );
                      }}
                      style={{ width: "100%", marginBottom: "5px" }}
                    >
                      <option value="">Select a project...</option>
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.name} ({project.project_type || "N/A"})
                        </option>
                      ))}
                    </Form.Select>

                    <Form.Label
                      style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        marginBottom: "4px",
                        color: "#000000",
                      }}
                    >
                      Task Description
                    </Form.Label>
                    <Form.Select
                      value={newTask.description}
                      onChange={(e) => {
                        const selectedDesc = filteredDescriptions.find(
                          (d) => d.id === e.target.value
                        );
                        setNewTask({
                          ...newTask,
                          description: selectedDesc
                            ? `${selectedDesc.code} - ${selectedDesc.description}`
                            : e.target.value,
                        });
                      }}
                      style={{
                        width: "100%",
                        fontSize: "12px",
                        marginBottom: "5px",
                      }}
                    >
                      <option value="">Select a task description...</option>
                      {filteredDescriptions.map((description) => (
                        <option key={description.id} value={description.id}>
                          {description.code} - {description.description} (
                          {description.category})
                        </option>
                      ))}
                    </Form.Select>

                    <Form.Control
                      type="text"
                      value={newTask.description}
                      onChange={(e) =>
                        setNewTask({ ...newTask, description: e.target.value })
                      }
                      placeholder="Or enter custom description..."
                      className="description-input"
                      style={{ width: "100%", fontSize: "12px" }}
                    />
                  </div>
                  <div
                    className="form-group"
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <Form.Label
                      style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        marginBottom: "4px",
                        color: "#000000",
                      }}
                    >
                      Mon
                    </Form.Label>
                    <Form.Control
                      type="number"
                      value={newTask.mon}
                      onChange={(e) =>
                        setNewTask({ ...newTask, mon: e.target.value })
                      }
                      min="0"
                      max="24"
                      step="0.25"
                      placeholder="0.0"
                      className="hours-input"
                      style={{
                        width: "70px",
                        padding: "8px 6px",
                        textAlign: "center",
                        border: "1px solid #ced4da",
                        borderRadius: "4px",
                        fontSize: "14px",
                        minHeight: "38px",
                      }}
                    />
                  </div>
                  <div
                    className="form-group"
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <Form.Label
                      style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        marginBottom: "4px",
                        color: "#000000",
                      }}
                    >
                      Tue
                    </Form.Label>
                    <Form.Control
                      type="number"
                      value={newTask.tue}
                      onChange={(e) =>
                        setNewTask({ ...newTask, tue: e.target.value })
                      }
                      min="0"
                      max="24"
                      step="0.25"
                      placeholder="0.0"
                      className="hours-input"
                      style={{
                        width: "70px",
                        padding: "8px 6px",
                        textAlign: "center",
                        border: "1px solid #ced4da",
                        borderRadius: "4px",
                        fontSize: "14px",
                        minHeight: "38px",
                      }}
                    />
                  </div>
                  <div
                    className="form-group"
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <Form.Label
                      style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        marginBottom: "4px",
                        color: "#000000",
                      }}
                    >
                      Wed
                    </Form.Label>
                    <Form.Control
                      type="number"
                      value={newTask.wed}
                      onChange={(e) =>
                        setNewTask({ ...newTask, wed: e.target.value })
                      }
                      min="0"
                      max="24"
                      step="0.25"
                      placeholder="0.0"
                      className="hours-input"
                      style={{
                        width: "70px",
                        padding: "8px 6px",
                        textAlign: "center",
                        border: "1px solid #ced4da",
                        borderRadius: "4px",
                        fontSize: "14px",
                        minHeight: "38px",
                      }}
                    />
                  </div>
                  <div
                    className="form-group"
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <Form.Label
                      style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        marginBottom: "4px",
                        color: "#000000",
                      }}
                    >
                      Thu
                    </Form.Label>
                    <Form.Control
                      type="number"
                      value={newTask.thu}
                      onChange={(e) =>
                        setNewTask({ ...newTask, thu: e.target.value })
                      }
                      min="0"
                      max="24"
                      step="0.25"
                      placeholder="0.0"
                      className="hours-input"
                      style={{
                        width: "70px",
                        padding: "8px 6px",
                        textAlign: "center",
                        border: "1px solid #ced4da",
                        borderRadius: "4px",
                        fontSize: "14px",
                        minHeight: "38px",
                      }}
                    />
                  </div>
                  <div
                    className="form-group"
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <Form.Label
                      style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        marginBottom: "4px",
                        color: "#000000",
                      }}
                    >
                      Fri
                    </Form.Label>
                    <Form.Control
                      type="number"
                      value={newTask.fri}
                      onChange={(e) =>
                        setNewTask({ ...newTask, fri: e.target.value })
                      }
                      min="0"
                      max="24"
                      step="0.25"
                      placeholder="0.0"
                      className="hours-input"
                      style={{
                        width: "70px",
                        padding: "8px 6px",
                        textAlign: "center",
                        border: "1px solid #ced4da",
                        borderRadius: "4px",
                        fontSize: "14px",
                        minHeight: "38px",
                      }}
                    />
                  </div>
                  <div
                    className="form-group"
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <Form.Label
                      style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        marginBottom: "4px",
                        color: "#000000",
                      }}
                    >
                      Sat
                    </Form.Label>
                    <Form.Control
                      type="number"
                      value={newTask.sat}
                      onChange={(e) =>
                        setNewTask({ ...newTask, sat: e.target.value })
                      }
                      min="0"
                      max="24"
                      step="0.25"
                      placeholder="0.0"
                      className="hours-input"
                      style={{
                        width: "70px",
                        padding: "8px 6px",
                        textAlign: "center",
                        border: "1px solid #ced4da",
                        borderRadius: "4px",
                        fontSize: "14px",
                        minHeight: "38px",
                      }}
                    />
                  </div>
                  <div
                    className="form-group"
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <Form.Label
                      style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        marginBottom: "4px",
                        color: "#000000",
                      }}
                    >
                      Sun
                    </Form.Label>
                    <Form.Control
                      type="number"
                      value={newTask.sun}
                      onChange={(e) =>
                        setNewTask({ ...newTask, sun: e.target.value })
                      }
                      min="0"
                      max="24"
                      step="0.25"
                      placeholder="0.0"
                      className="hours-input"
                      style={{
                        width: "70px",
                        padding: "8px 6px",
                        textAlign: "center",
                        border: "1px solid #ced4da",
                        borderRadius: "4px",
                        fontSize: "14px",
                        minHeight: "38px",
                      }}
                    />
                  </div>
                </div>
                <div style={{ marginTop: "20px", textAlign: "center" }}>
                  <Button
                    variant="primary"
                    onClick={addNewRow}
                    style={{
                      background: "#ffa500",
                      color: "#000000",
                      border: "1px solid #ffa500",
                      padding: "15px 30px",
                      borderRadius: "6px",
                      fontSize: "16px",
                      fontWeight: "600",
                    }}
                  >
                    ➕ Add Task
                  </Button>
                </div>
              </div>
            </div>

            {/* Summary Section */}
            <div
              className="summary-section"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "20px",
                marginTop: "25px",
              }}
            >
              <div
                className="summary-card"
                style={{
                  background: "rgba(255, 255, 255, 0.9)",
                  border: "1px solid #ffa500",
                  borderRadius: "12px",
                  padding: "20px",
                  textAlign: "center",
                  boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
                  backdropFilter: "blur(5px)",
                }}
              >
                <div
                  className="summary-value"
                  style={{
                    fontSize: "28px",
                    fontWeight: "700",
                    color: "#ffa500",
                    marginBottom: "8px",
                  }}
                >
                  {summary.total.toFixed(1)}
                </div>
                <div
                  className="summary-label"
                  style={{
                    color: "#000000",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                >
                  Total Hours
                </div>
              </div>
              <div
                className="summary-card"
                style={{
                  background: "rgba(255, 255, 255, 0.9)",
                  border: "1px solid #ffa500",
                  borderRadius: "12px",
                  padding: "20px",
                  textAlign: "center",
                  boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
                  backdropFilter: "blur(5px)",
                }}
              >
                <div
                  className="summary-value"
                  style={{
                    fontSize: "28px",
                    fontWeight: "700",
                    color: "#ffa500",
                    marginBottom: "8px",
                  }}
                >
                  {summary.weekdays.toFixed(1)}
                </div>
                <div
                  className="summary-label"
                  style={{
                    color: "#000000",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                >
                  Weekday Hours
                </div>
              </div>
              <div
                className="summary-card"
                style={{
                  background: "rgba(255, 255, 255, 0.9)",
                  border: "1px solid #ffa500",
                  borderRadius: "12px",
                  padding: "20px",
                  textAlign: "center",
                  boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
                  backdropFilter: "blur(5px)",
                }}
              >
                <div
                  className="summary-value"
                  style={{
                    fontSize: "28px",
                    fontWeight: "700",
                    color: "#ffa500",
                    marginBottom: "8px",
                  }}
                >
                  {summary.weekends.toFixed(1)}
                </div>
                <div
                  className="summary-label"
                  style={{
                    color: "#000000",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                >
                  Weekend Hours
                </div>
              </div>
              <div
                className="summary-card"
                style={{
                  background: "rgba(255, 255, 255, 0.9)",
                  border: "1px solid #ffa500",
                  borderRadius: "12px",
                  padding: "20px",
                  textAlign: "center",
                  boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
                  backdropFilter: "blur(5px)",
                }}
              >
                <div
                  className="summary-value"
                  style={{
                    fontSize: "28px",
                    fontWeight: "700",
                    color: "#ffa500",
                    marginBottom: "8px",
                  }}
                >
                  {summary.dailyAvg.toFixed(1)}
                </div>
                <div
                  className="summary-label"
                  style={{
                    color: "#000000",
                    fontSize: "14px",
                    fontWeight: "600",
                  }}
                >
                  Daily Average
                </div>
              </div>
            </div>

            {/* Templates Section */}
            <div
              className="templates-section"
              style={{
                background: "rgba(255, 255, 255, 0.95)",
                border: "1px solid #ffa500",
                borderRadius: "12px",
                margin: "40px 0 25px",
                overflow: "hidden",
                backdropFilter: "blur(10px)",
              }}
            >
              <div
                className="templates-header"
                style={{
                  background: "rgba(255, 165, 0, 0.1)",
                  color: "#000000",
                  padding: "15px 20px",
                  fontWeight: "700",
                  fontSize: "16px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "1px solid #ffa500",
                }}
              >
                <span>🎯 Template Management</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const savedTemplates = JSON.parse(
                      localStorage.getItem("timesheetTemplates") || "[]"
                    );
                    setTemplates(savedTemplates);
                  }}
                  style={{
                    background: "rgba(255, 255, 255, 0.9)",
                    border: "1px solid #ffa500",
                    color: "#000000",
                    padding: "8px 16px",
                    borderRadius: "6px",
                    fontSize: "13px",
                    fontWeight: "600",
                    minHeight: "36px",
                  }}
                >
                  Refresh
                </Button>
              </div>
              <div className="templates-body" style={{ padding: "20px" }}>
                <TemplateList
                  templates={templates}
                  onApply={applyTemplate}
                  onEdit={(index) => {
                    const template = templates[index];
                    const templateName = window.prompt(
                      "Enter new name for template:",
                      template.name
                    );
                    if (templateName) {
                      const updatedTemplates = [...templates];
                      updatedTemplates[index].name = templateName;
                      setTemplates(updatedTemplates);
                      localStorage.setItem(
                        "timesheetTemplates",
                        JSON.stringify(updatedTemplates)
                      );
                    }
                  }}
                  onDelete={deleteTemplate}
                />
              </div>
            </div>

            {/* Previous Submissions Section */}
            <div
              className="submissions-section"
              style={{
                background: "rgba(255, 255, 255, 0.95)",
                border: "1px solid #ffa500",
                borderRadius: "12px",
                margin: "25px 0",
                overflow: "hidden",
                backdropFilter: "blur(10px)",
              }}
            >
              <div
                className="submissions-header"
                style={{
                  background: "rgba(74, 137, 220, 0.1)",
                  color: "#000000",
                  padding: "15px 20px",
                  fontWeight: "700",
                  fontSize: "16px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "1px solid #ffa500",
                }}
              >
                <span>📋 Previous Submissions</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={fetchSubmissions}
                  style={{
                    background: "rgba(255, 255, 255, 0.9)",
                    border: "1px solid #ffa500",
                    color: "#000000",
                    padding: "8px 16px",
                    borderRadius: "6px",
                    fontSize: "13px",
                    fontWeight: "600",
                    minHeight: "36px",
                  }}
                >
                  Refresh
                </Button>
              </div>
              <div className="submissions-body" style={{ padding: "20px" }}>
                {submissions.length === 0 ? (
                  <p
                    style={{
                      color: "#666",
                      textAlign: "center",
                      padding: "20px",
                    }}
                  >
                    No previous submissions found.
                  </p>
                ) : (
                  <div style={{ maxHeight: "300px", overflowY: "auto" }}>
                    {submissions.map((submission) => (
                      <div
                        key={submission.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "12px",
                          border: "1px solid rgba(74, 137, 220, 0.3)",
                          borderRadius: "6px",
                          marginBottom: "10px",
                          background: "rgba(255, 255, 255, 0.9)",
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <h4
                            style={{
                              fontSize: "14px",
                              marginBottom: "4px",
                              color: "#000000",
                            }}
                          >
                            Week: {submission.week_key}
                          </h4>
                          <p style={{ fontSize: "12px", color: "#666" }}>
                            Submitted:{" "}
                            {submission.submitted_at
                              ? new Date(
                                  submission.submitted_at
                                ).toLocaleDateString()
                              : "N/A"}{" "}
                            • Total Hours: {submission.total_hours}
                          </p>
                        </div>
                        <div style={{ display: "flex", alignItems: "center" }}>
                          <Badge
                            bg={
                              submission.status === "approved"
                                ? "success"
                                : submission.status === "rejected"
                                ? "danger"
                                : submission.status === "submitted"
                                ? "warning"
                                : "secondary"
                            }
                            style={{
                              fontSize: "12px",
                              padding: "6px 10px",
                              borderRadius: "4px",
                            }}
                          >
                            {submission.status || "draft"}
                          </Badge>
                          {submission.status === "rejected" && (
                            <span
                              style={{
                                marginLeft: "10px",
                                fontSize: "12px",
                                color: "#ff0000",
                                maxWidth: "150px",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                              title={submission.rejection_reason}
                            >
                              {submission.rejection_reason}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Template Management Modal */}
      <Modal
        show={showTemplateModal}
        onHide={() => setShowTemplateModal(false)}
        size="lg"
      >
        <div
          className="modal-content"
          style={{
            background: "rgba(255, 255, 255, 0.95)",
            margin: "10% auto",
            padding: "30px",
            border: "2px solid #ffa500",
            borderRadius: "12px",
            width: "80%",
            maxWidth: "500px",
            boxShadow: "0 8px 25px rgba(0, 0, 0, 0.3)",
            backdropFilter: "blur(10px)",
            color: "#000000",
          }}
        >
          <div
            className="modal-header"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
              paddingBottom: "10px",
              borderBottom: "1px solid #ffa500",
              color: "#000000",
            }}
          >
            <h2 style={{ color: "#000000", fontSize: "20px" }}>
              📋 Manage Templates
            </h2>
            <button
              className="close"
              onClick={() => setShowTemplateModal(false)}
              style={{
                background: "none",
                border: "none",
                fontSize: "24px",
                cursor: "pointer",
                color: "#000000",
              }}
            >
              &times;
            </button>
          </div>
          <div className="modal-body" style={{ color: "#000000" }}>
            <div style={{ marginBottom: "20px" }}>
              <Form.Label style={{ color: "#000000" }}>
                <strong>Template Name:</strong>
              </Form.Label>
              <Form.Control
                type="text"
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                placeholder="Enter template name..."
                style={{ width: "100%", margin: "10px 0", color: "#000000" }}
              />
              <Button
                variant="primary"
                onClick={createTemplate}
                style={{
                  background: "#ffa500",
                  color: "#000000",
                  border: "1px solid #ffa500",
                  padding: "12px 24px",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: "600",
                }}
              >
                Create New Template
              </Button>
            </div>
            <div id="modal-templates-list">
              <TemplateList
                templates={templates}
                onApply={(index) => {
                  applyTemplate(index);
                  setShowTemplateModal(false);
                }}
                onEdit={(index) => {
                  // No edit functionality in modal, but we need to provide a function
                  console.log("Edit not available in modal");
                }}
                onDelete={(index) => {
                  deleteTemplate(index);
                  // Refresh the templates list
                  const savedTemplates = JSON.parse(
                    localStorage.getItem("timesheetTemplates") || "[]"
                  );
                  setTemplates(savedTemplates);
                }}
                showEdit={true}
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TimesheetPage;
