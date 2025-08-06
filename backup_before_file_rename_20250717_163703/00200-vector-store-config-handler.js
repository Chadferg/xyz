import { SettingsManager } from "../services/00200-settings-manager.js";
import { VectorStoreAdapter } from "../services/00200-vector-store-adapter.js";
import log from "@common/js/utils/00200-logger.js";

class VectorStoreConfigHandler {
  constructor() {
    this.modalId = "A-0200-vector-store-config-modal";
    this.formId = "vectorStoreConfigForm";
    this.isInitialized = false;
  }

  async init() {
    if (this.isInitialized) {
      return;
    }

    try {
      // Wait for DOM to be ready
      if (document.readyState !== "complete") {
        await new Promise((resolve) => {
          window.addEventListener("load", resolve);
        });
      }

      this.$modal = $(`#${this.modalId}`);
      if (!this.$modal.length) {
        throw new Error(`Modal element not found: ${this.modalId}`);
      }

      this.setupEventListeners();
      this.loadCurrentSettings();
      this.isInitialized = true;
      log("✅ VectorStoreConfigHandler initialized successfully");
    } catch (error) {
      log.error("❌ Error initializing VectorStoreConfigHandler:", error);
      throw error;
    }
  }

  setupEventListeners() {
    // Store type change handler
    $("#vectorStoreType").on("change", () => this.handleStoreTypeChange());

    // Test configuration button
    $("#testConfigBtn").on("click", () => this.testConfiguration());

    // Save configuration button
    $("#saveConfigBtn").on("click", () => this.saveConfiguration());

    // Modal events
    this.$modal.on("show.bs.modal", () => this.loadCurrentSettings());
  }

  handleStoreTypeChange() {
    const storeType = $("#vectorStoreType").val();

    // Toggle configuration sections
    if (storeType === VectorStoreAdapter.STORES.SUPABASE) {
      $("#supabaseConfig").show();
      $("#pineconeConfig").hide();
    } else {
      $("#supabaseConfig").hide();
      $("#pineconeConfig").show();
    }
  }

  loadCurrentSettings() {
    const settings = SettingsManager.getSettings();

    // Set vector store type
    $("#vectorStoreType").val(
      settings.vectorStoreType || VectorStoreAdapter.STORES.SUPABASE
    );

    // Set Supabase settings
    $("#supabaseUrl").val(settings.supabaseUrl || "");
    $("#supabaseKey").val(settings.supabaseKey || "");

    // Set Pinecone settings
    $("#pineconeApiKey").val(settings.pineconeApiKey || "");
    $("#pineconeIndex").val(settings.pineconeIndex || "");

    // Set endpoint
    $("#vectorStoreEndpoint").val(settings.vectorStoreEndpoint || "");

    // Show/hide appropriate config section
    this.handleStoreTypeChange();
  }

  async testConfiguration() {
    try {
      const config = this.getFormConfig();
      const testEndpoint = `${config.vectorStoreEndpoint}/test`;

      const response = await fetch(testEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${
            config.storeType === VectorStoreAdapter.STORES.SUPABASE
              ? config.supabaseKey
              : config.pineconeApiKey
          }`,
        },
        body: JSON.stringify({
          storeType: config.storeType,
          config: config,
        }),
      });

      if (!response.ok) {
        throw new Error(`Configuration test failed: ${response.statusText}`);
      }

      const result = await response.json();
      alert("Configuration test successful!");
      log("✅ Configuration test result:", result);
    } catch (error) {
      log.error("❌ Configuration test error:", error);
      alert(`Configuration test failed: ${error.message}`);
    }
  }

  getFormConfig() {
    const storeType = $("#vectorStoreType").val();
    const config = {
      storeType,
      vectorStoreEndpoint: $("#vectorStoreEndpoint").val(),
    };

    if (storeType === VectorStoreAdapter.STORES.SUPABASE) {
      config.supabaseUrl = $("#supabaseUrl").val();
      config.supabaseKey = $("#supabaseKey").val();
    } else {
      config.pineconeApiKey = $("#pineconeApiKey").val();
      config.pineconeIndex = $("#pineconeIndex").val();
    }

    return config;
  }

  saveConfiguration() {
    try {
      const config = this.getFormConfig();

      if (config.storeType === VectorStoreAdapter.STORES.SUPABASE) {
        if (!config.supabaseUrl || !config.supabaseKey) {
          throw new Error("Supabase URL and key are required");
        }
        SettingsManager.setSupabaseConfig(
          config.supabaseUrl,
          config.supabaseKey
        );
      } else {
        if (!config.pineconeApiKey || !config.pineconeIndex) {
          throw new Error("Pinecone API key and index are required");
        }
        SettingsManager.setPineconeConfig(
          config.pineconeApiKey,
          config.pineconeIndex
        );
      }

      // Update endpoint if provided
      if (config.vectorStoreEndpoint) {
        SettingsManager.updateSettings({
          vectorStoreEndpoint: config.vectorStoreEndpoint,
        });
      }

      alert("Configuration saved successfully!");
      this.$modal.modal("hide");
    } catch (error) {
      log.error("❌ Error saving configuration:", error);
      alert(`Error saving configuration: ${error.message}`);
    }
  }
}

// Create and export singleton instance
const vectorStoreConfigHandler = new VectorStoreConfigHandler();
export default vectorStoreConfigHandler;

// Initialize when the module is loaded
vectorStoreConfigHandler.init().catch(error => log.error("❌ Error initializing vector store config handler:", error));
