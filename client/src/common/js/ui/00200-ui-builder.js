import { sectionMappings } from './00200-ui-display-mappings.js';

export function createSettingsUI(container) {
  return {
    buildSettingsUI(accordionSettings, buttonSettings) {
      console.log("Building settings UI with:", {
        accordionSettings,
        buttonSettings,
      });

      // Clear existing content
      container.innerHTML = "";

      // Create accordion settings section
      const accordionSection = document.createElement("div");
      accordionSection.className = "settings-section";

      // Add section title
      const accordionTitle = document.createElement("h3");
      accordionTitle.textContent = "Accordion Menu Settings";
      accordionSection.appendChild(accordionTitle);

      // Add description
      const description = document.createElement("p");
      description.className = "settings-description mb-4";
      description.innerHTML = `
        These settings control the visibility of menu items in the accordion menu system. 
        <ul class="mt-2">
          <li>When checked, the menu item will be visible in the accordion menu</li>
          <li>When unchecked, the menu item will be hidden</li>
          <li>Parent items with indented child items below them will hide/show all their children when toggled</li>
        </ul>
      `;
      accordionSection.appendChild(description);

      // Create main menu items section
      const mainMenuSection = document.createElement("div");
      mainMenuSection.className = "settings-subsection";
      const mainMenuTitle = document.createElement("h4");
      mainMenuTitle.textContent = "Main Menu Items";
      mainMenuSection.appendChild(mainMenuTitle);

      // Convert Map to Array
      const settingsArray = Array.from(accordionSettings.values());

      // Group settings by parent_id
      const groupedSettings = new Map();
      for (const setting of settingsArray) {
        const parentId = setting.parent_id || "root";
        if (!groupedSettings.has(parentId)) {
          groupedSettings.set(parentId, []);
        }
        groupedSettings.get(parentId).push(setting);
      }

      // Sort each group by display_order
      for (const [_, group] of groupedSettings) {
        group.sort((a, b) => a.display_order - b.display_order);
      }

      // Function to get section info from mappings
      const getSectionInfo = (optionId) => {
        for (const [_, section] of Object.entries(sectionMappings)) {
          if (section.optionId === optionId) {
            return section;
          }
          if (section.subsections) {
            for (const subsection of Object.values(section.subsections)) {
              if (subsection.optionId === optionId) {
                return subsection;
              }
            }
          }
        }
        return null;
      };

      // Function to create checkbox element
      const createCheckbox = (setting, level) => {
        const itemContainer = document.createElement("div");
        itemContainer.className = "form-check mb-2";
        itemContainer.style.marginLeft = `${level === 0 ? 20 : 60}px`;

        const row = document.createElement("div");
        row.className = "d-flex align-items-center";

        // Checkbox and label group
        const checkboxLabelGroup = document.createElement("div");
        checkboxLabelGroup.className = "d-flex align-items-center";
        checkboxLabelGroup.style.width = "300px";
        checkboxLabelGroup.style.flexShrink = "0";
        checkboxLabelGroup.style.gap = "8px";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "form-check-input";
        checkbox.id = `accordion-option-${setting.option_id}`;
        checkbox.checked = setting.is_visible;
        checkbox.setAttribute("data-option-id", setting.option_id);
        if (setting.parent_id) {
          checkbox.setAttribute("data-parent-id", setting.parent_id);
        }

        // Add event listener for checkbox changes
        checkbox.addEventListener("change", (e) => {
          console.log("Checkbox changed:", {
            optionId: setting.option_id,
            checked: e.target.checked,
          });

          // Create and dispatch custom event
          const event = new CustomEvent("settingChange", {
            detail: {
              setting: setting,
              isButton: false,
              checked: e.target.checked,
            },
          });
          container.dispatchEvent(event);

          // Update child checkboxes if this is a parent
          const children = container.querySelectorAll(
            `input[data-parent-id="${setting.option_id}"]`
          );
          for (const child of children) {
            child.checked = e.target.checked;
            child.dispatchEvent(new Event("change"));
          }
        });

        const label = document.createElement("label");
        label.className = "form-check-label mb-0";
        label.style.fontWeight = level === 0 ? "600" : "400";
        label.htmlFor = `accordion-option-${setting.option_id}`;
        label.textContent = setting.option_name;

        // Description
        const sectionInfo = getSectionInfo(setting.option_id);
        if (sectionInfo) {
          const description = document.createElement("small");
          description.className = "text-muted mb-0";
          description.style.color = "#999";
          description.style.fontStyle = "italic";
          description.style.marginLeft = "40px";
          description.style.flexGrow = "1";
          const links = sectionInfo.links || [];
          const pages = links.map(link => link.replace(".html", "").replace(/^\d+-/, ""));
          const uniquePages = [...new Set(pages)].filter(page => page !== "all-documents" && page !== "all-team-chat");
          description.textContent = uniquePages.join(", ");

          checkboxLabelGroup.appendChild(checkbox);
          checkboxLabelGroup.appendChild(label);
          row.appendChild(checkboxLabelGroup);
          row.appendChild(description);
        } else {
          checkboxLabelGroup.appendChild(checkbox);
          checkboxLabelGroup.appendChild(label);
          row.appendChild(checkboxLabelGroup);
        }

        itemContainer.appendChild(row);
        return itemContainer;
      };

      // Function to recursively add settings
      const addSettings = (parentId, level = 0) => {
        const settings = groupedSettings.get(parentId) || [];
        for (const setting of settings) {
          const checkbox = createCheckbox(setting, level);
          mainMenuSection.appendChild(checkbox);

          // Recursively add children
          if (groupedSettings.has(setting.option_id)) {
            addSettings(setting.option_id, level + 1);
          }
        }
      };

      // Add root level settings and their children
      addSettings("root");

      accordionSection.appendChild(mainMenuSection);
      container.appendChild(accordionSection);

      // Create button settings section if button settings exist
      if (buttonSettings && buttonSettings.size > 0) {
        const buttonSection = document.createElement("div");
        buttonSection.className = "settings-section mt-5";

        const buttonTitle = document.createElement("h3");
        buttonTitle.textContent = "Button Settings";
        buttonSection.appendChild(buttonTitle);

        // Add button settings description
        const buttonDescription = document.createElement("p");
        buttonDescription.className = "settings-description mb-4";
        buttonDescription.innerHTML = `
          These settings control the visibility of buttons throughout the application.
          <ul class="mt-2">
            <li>When checked, the button will be visible on its respective page</li>
            <li>When unchecked, the button will be hidden</li>
          </ul>
        `;
        buttonSection.appendChild(buttonDescription);

        // Convert Map to Array and sort by button_id
        const buttonArray = Array.from(buttonSettings.values()).sort(
          (a, b) => a.button_id - b.button_id
        );

        for (const setting of buttonArray) {
          const itemContainer = document.createElement("div");
          itemContainer.className = "form-check mb-2";
          itemContainer.style.marginLeft = "20px";

          const row = document.createElement("div");
          row.className = "d-flex align-items-center";

          // Checkbox and label group
          const checkboxLabelGroup = document.createElement("div");
          checkboxLabelGroup.className = "d-flex align-items-center";
          checkboxLabelGroup.style.width = "300px";
          checkboxLabelGroup.style.flexShrink = "0";
          checkboxLabelGroup.style.gap = "8px";

          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";
          checkbox.className = "form-check-input";
          checkbox.id = `button-option-${setting.button_id}`;
          checkbox.checked = setting.is_visible;
          checkbox.setAttribute("data-button-id", setting.button_id);

          // Add event listener for checkbox changes
          checkbox.addEventListener("change", (e) => {
            // Create and dispatch custom event
            const event = new CustomEvent("settingChange", {
              detail: {
                setting: setting,
                isButton: true,
                checked: e.target.checked,
              },
            });
            container.dispatchEvent(event);
          });

          const label = document.createElement("label");
          label.className = "form-check-label mb-0";
          label.style.fontWeight = "600";
          label.htmlFor = `button-option-${setting.button_id}`;
          label.textContent = setting.button_name;

          // Description
          const description = document.createElement("small");
          description.className = "text-muted mb-0";
          description.style.color = "#999";
          description.style.fontStyle = "italic";
          description.style.marginLeft = "40px";
          description.style.flexGrow = "1";
          description.textContent = setting.button_name.toLowerCase();

          checkboxLabelGroup.appendChild(checkbox);
          checkboxLabelGroup.appendChild(label);
          row.appendChild(checkboxLabelGroup);
          row.appendChild(description);
          itemContainer.appendChild(row);
          buttonSection.appendChild(itemContainer);
        }

        container.appendChild(buttonSection);
      }

      console.log("Settings UI built successfully");
    },
  };
}
