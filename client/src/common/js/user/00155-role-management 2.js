// Role management functionality

async function getRoleOptions() {
    try {
        const supabase = await getSupabase(window);
        const { data: roles, error } = await supabase
            .from("role_definitions")
            .select("role_name");

        if (error) throw error;

        return roles
            .map(
                (role) =>
                    `<option value="${role.role_name}">${role.role_name}</option>`
            )
            .join("");
    } catch (error) {
        console.error("Error fetching roles:", error);
        return "";
    }
}

async function loadRoles() {
    try {
        const supabase = await getSupabase(window);
        const { data: roles, error } = await supabase
            .from("role_definitions")
            .select("*");

        if (error) throw error;

        const tableBody = document.querySelector("#roleTable tbody");
        tableBody.innerHTML = "";

        if (roles && roles.length > 0) {
            roles.forEach((role) => {
                const row = document.createElement("tr");
                row.innerHTML = `
                    <td>${role.role_name}</td>
                    <td>${role.permissions ? role.permissions.join(", ") : ""}</td>
                    <td>
                        <button onclick="editRole('${role.role_name}')">Edit</button>
                        <button onclick="deleteRole('${role.role_name}')">Delete</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
            showMessage(`${roles.length} roles loaded successfully`, "success");
        } else {
            showMessage("No roles found", "info");
        }
    } catch (error) {
        showError("Error loading roles:", error);
    }
}

async function importDefaultRoles() {
    try {
        const supabase = await getSupabase(window);
        
        const defaultRoles = [
            { role_name: 'admin', permissions: ['read:all', 'write:all'] },
            { role_name: 'safety_admin', permissions: ['read:safety', 'write:safety'] },
            { role_name: 'contracts_manager', permissions: ['read:contracts', 'write:contracts'] },
            { role_name: 'finance_user', permissions: ['read:finance'] },
            { role_name: 'hr_admin', permissions: ['read:hr', 'write:hr'] },
            { role_name: 'it_support', permissions: ['read:it', 'write:it'] },
            { role_name: 'general_user', permissions: ['read:general'] }
        ];

        const { error } = await supabase
            .from('role_definitions')
            .upsert(defaultRoles, { onConflict: 'role_name' });

        if (error) throw error;

        showMessage("Default roles imported successfully", "success");
        loadRoles();
        
        // Update role select in create user form
        const roleSelect = document.getElementById("newUserRole");
        roleSelect.innerHTML = '<option value="">Select Role</option>' + await getRoleOptions();
    } catch (error) {
        showError("Error importing default roles:", error);
    }
}

async function editRole(roleName) {
    try {
        const supabase = await getSupabase(window);
        const { data: role, error } = await supabase
            .from("role_definitions")
            .select("*")
            .eq("role_name", roleName)
            .single();

        if (error) throw error;

        document.getElementById("roleName").value = role.role_name;
        const permissionsList = document.getElementById("permissionsList");
        permissionsList.innerHTML = role.permissions.map(permission => `
            <div>
                <input type="checkbox" id="${permission}" checked>
                <label for="${permission}">${permission}</label>
            </div>
        `).join('');

        document.getElementById("addRoleForm").style.display = "block";
    } catch (error) {
        showError("Error loading role for edit:", error);
    }
}

async function deleteRole(roleName) {
    if (!confirm(`Are you sure you want to delete the role "${roleName}"?`)) return;

    try {
        const supabase = await getSupabase(window);
        const { error } = await supabase
            .from("role_definitions")
            .delete()
            .eq("role_name", roleName);

        if (error) throw error;

        showMessage(`Role "${roleName}" deleted successfully`, "success");
        loadRoles();
    } catch (error) {
        showError("Error deleting role:", error);
    }
}

async function saveRole(event) {
    event.preventDefault();
    const roleName = document.getElementById("roleName").value;
    const permissions = Array.from(document.querySelectorAll("#permissionsList input:checked"))
        .map(input => input.id);

    try {
        const supabase = await getSupabase(window);
        const { error } = await supabase
            .from("role_definitions")
            .upsert({
                role_name: roleName,
                permissions: permissions
            }, { onConflict: 'role_name' });

        if (error) throw error;

        showMessage("Role saved successfully", "success");
        document.getElementById("addRoleForm").style.display = "none";
        loadRoles();
    } catch (error) {
        showError("Error saving role:", error);
    }
}

function cancelRoleEdit() {
    document.getElementById("addRoleForm").style.display = "none";
    document.getElementById("roleForm").reset();
}

function showAddRoleForm() {
    document.getElementById("roleName").value = "";
    document.getElementById("permissionsList").innerHTML = `
        <div><input type="checkbox" id="read:all"><label for="read:all">read:all</label></div>
        <div><input type="checkbox" id="write:all"><label for="write:all">write:all</label></div>
        <div><input type="checkbox" id="read:safety"><label for="read:safety">read:safety</label></div>
        <div><input type="checkbox" id="write:safety"><label for="write:safety">write:safety</label></div>
        <div><input type="checkbox" id="read:contracts"><label for="read:contracts">read:contracts</label></div>
        <div><input type="checkbox" id="write:contracts"><label for="write:contracts">write:contracts</label></div>
        <div><input type="checkbox" id="read:finance"><label for="read:finance">read:finance</label></div>
        <div><input type="checkbox" id="write:finance"><label for="write:finance">write:finance</label></div>
    `;
    document.getElementById("addRoleForm").style.display = "block";
}

// Export functions that need to be accessed from HTML
window.getRoleOptions = getRoleOptions;
window.loadRoles = loadRoles;
window.importDefaultRoles = importDefaultRoles;
window.editRole = editRole;
window.deleteRole = deleteRole;
window.saveRole = saveRole;
window.cancelRoleEdit = cancelRoleEdit;
window.showAddRoleForm = showAddRoleForm;

export {
    getRoleOptions,
    loadRoles,
    importDefaultRoles,
    editRole,
    deleteRole,
    saveRole,
    cancelRoleEdit,
    showAddRoleForm
};
