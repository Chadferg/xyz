/**
 * Modal Permissions Handler
 * This module handles permission checks for modal access and button interactions
 */

export function checkModalPermissions(pageId, modalId) {
  const userRole = sessionStorage.getItem("userRole");
  const userPermissions = JSON.parse(
    sessionStorage.getItem("userPermissions") || "[]"
  );

  // Admin has full access
  if (userRole === "admin") {
    return {
      canView: true,
      canAdd: true,
      canEdit: true,
      canDelete: true,
    };
  }

  // Check if user has general modal access for this page
  const hasModalAccess = userPermissions.some(
    (permission) =>
      permission === `modal:${pageId}` ||
      permission === `modal:${pageId}:view` ||
      permission === "modal:all"
  );

  // Check specific button permissions
  const canAdd = userPermissions.some(
    (permission) =>
      permission === `button:${pageId}:add` || permission === "button:all"
  );

  const canEdit = userPermissions.some(
    (permission) =>
      permission === `button:${pageId}:edit` || permission === "button:all"
  );

  const canDelete = userPermissions.some(
    (permission) =>
      permission === `button:${pageId}:delete` || permission === "button:all"
  );

  return {
    canView: hasModalAccess,
    canAdd,
    canEdit,
    canDelete,
  };
}

export function setupModalPermissions(pageId, modalId) {
  const permissions = checkModalPermissions(pageId, modalId);

  // If user can't view the modal at all, prevent it from opening
  if (!permissions.canView) {
    $(`#${modalId}`).on("show.bs.modal", (e) => {
      e.preventDefault();
      alert("You do not have permission to view this modal.");
    });
    return;
  }

  // Setup button visibility and functionality based on permissions
  const modal = document.getElementById(modalId);
  if (!modal) return;

  // Handle add button
  const addBtn = modal.querySelector('[data-action="add"]');
  if (addBtn) {
    if (!permissions.canAdd) {
      addBtn.style.display = "none";
    }
  }

  // Handle edit button
  const editBtn = modal.querySelector('[data-action="edit"]');
  if (editBtn) {
    if (!permissions.canEdit) {
      editBtn.style.display = "none";
    }
  }

  // Handle delete button
  const deleteBtn = modal.querySelector('[data-action="delete"]');
  if (deleteBtn) {
    if (!permissions.canDelete) {
      deleteBtn.style.display = "none";
    }
  }

  // Add click handlers to check permissions before action
  modal.addEventListener("click", (e) => {
    const actionButton = e.target.closest("[data-action]");
    if (!actionButton) return;

    const action = actionButton.dataset.action;
    let canProceed = false;

    switch (action) {
      case "add":
        canProceed = permissions.canAdd;
        break;
      case "edit":
        canProceed = permissions.canEdit;
        break;
      case "delete":
        canProceed = permissions.canDelete;
        break;
      default:
        canProceed = true;
    }

    if (!canProceed) {
      e.preventDefault();
      e.stopPropagation();
      alert(`You do not have permission to ${action} in this modal.`);
    }
  });
}

// Function to extract page ID from current URL
export function getCurrentPageId() {
  const path = window.location.pathname;
  const match = path.match(/(\d{4})/);
  return match ? match[1] : null;
}
