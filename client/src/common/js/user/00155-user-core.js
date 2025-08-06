// Core user management functionality

async function showError(message, details) {
    console.error(message, details);
    showMessage(message, "error");
    const errorDetails = document.getElementById("errorDetails");
    errorDetails.textContent = JSON.stringify(details, null, 2);
    errorDetails.style.display = "block";
}

function showMessage(message, type) {
    const messageElement = document.getElementById("message");
    messageElement.textContent = message;
    messageElement.className = `message ${type}-message`;
    document.getElementById("errorDetails").style.display = "none";
}

function showTab(tabName) {
    document.querySelectorAll(".tab-content").forEach((tab) => tab.classList.remove("active"));
    document.querySelectorAll(".tab-button").forEach((btn) => btn.classList.remove("active"));

    document.getElementById(tabName + "Tab").classList.add("active");
    document.querySelector(`button[onclick="showTab('${tabName}')"]`).classList.add("active");

    if (tabName === "users") loadUsers();
    else if (tabName === "roles") loadRoles();
    else if (tabName === "audit") refreshAuditLog();
}

async function loadUsers() {
    try {
        const supabase = await getSupabase(window);

        const { data: users, error } = await supabase
            .from("user_management")
            .select("*, user_companies(company_id)");

        if (error) throw error;

        const tableBody = document.querySelector("#userTable tbody");
        tableBody.innerHTML = "";

        const roleOptions = await getRoleOptions();
        const companies = await getCompanies();

        if (users && users.length > 0) {
            users.forEach((user) => {
                const row = document.createElement("tr");
                const userCompanies = user.user_companies || [];
                const companyNames = userCompanies
                    .map(uc => companies.find(c => c.id === uc.company_id)?.name || '')
                    .filter(name => name)
                    .join(", ");

                row.innerHTML = `
                    <td><input type="checkbox" class="user-select" value="${user.user_id}"></td>
                    <td>${user.email}</td>
                    <td>
                        <select onchange="updateUserRole('${user.user_id}', this.value)">
                            ${roleOptions.replace(
                                `value="${user.role || ""}"`,
                                `value="${user.role || ""}" selected`
                            )}
                        </select>
                    </td>
                    <td>
                        <select multiple onchange="updateUserCompanies('${user.user_id}', this)" class="company-select">
                            ${companies.map(company => `
                                <option value="${company.id}" ${userCompanies.some(uc => uc.company_id === company.id) ? 'selected' : ''}>
                                    ${company.name}
                                </option>
                            `).join('')}
                        </select>
                    </td>
                    <td class="status-${user.active ? "active" : "inactive"}">
                        ${user.active ? "Active" : "Inactive"}
                    </td>
                    <td>
                        <button onclick="toggleUserStatus('${user.user_id}', ${!user.active})">
                            ${user.active ? "Deactivate" : "Activate"}
                        </button>
                        <button onclick="resetUserPassword('${user.user_id}')">Reset Password</button>
                        <button onclick="removeUser('${user.user_id}')">Delete</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
            showMessage(`${users.length} users loaded successfully`, "success");
        } else {
            showMessage("No users found", "error");
        }

        // Update companies in the new user form
        const newUserCompanies = document.getElementById("newUserCompanies");
        newUserCompanies.innerHTML = companies.map(company => 
            `<option value="${company.id}">${company.name}</option>`
        ).join('');

    } catch (error) {
        showError("Error loading users:", error);
    }
}

async function createUser(event) {
    event.preventDefault();
    const email = document.getElementById("newUserEmail").value;
    const role = document.getElementById("newUserRole").value;
    const companiesSelect = document.getElementById("newUserCompanies");
    const selectedCompanyIds = Array.from(companiesSelect.selectedOptions).map(option => option.value);

    try {
        // Generate a random temporary password
        const tempPassword = Math.random().toString(36).slice(-8);
        
        const result = await signup(email, tempPassword, role);

        if (result.success) {
            // Assign companies to the new user
            const supabase = await getSupabase(window);
            if (selectedCompanyIds.length > 0) {
                const { error: companyError } = await supabase
                    .from("user_companies")
                    .insert(selectedCompanyIds.map(companyId => ({
                        user_id: result.userId,
                        company_id: companyId
                    })));

                if (companyError) throw companyError;
            }

            await logAuditEvent("New user invited", email);
            showMessage("Invitation sent successfully. User will receive an email to set up their account.", "success");
            loadUsers();
            // Clear form
            event.target.reset();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        showError("Error inviting user:", error);
    }
}

async function toggleUserStatus(userId, newStatus) {
    try {
        const supabase = await getSupabase(window);
        const { error } = await supabase
            .from("user_management")
            .update({ active: newStatus })
            .eq("user_id", userId);

        if (error) throw error;

        await logAuditEvent(
            `User status changed to ${newStatus ? "active" : "inactive"}`,
            userId
        );
        showMessage(
            `User ${newStatus ? "activated" : "deactivated"} successfully`,
            "success"
        );
        loadUsers();
    } catch (error) {
        showError("Error updating user status:", error);
    }
}

async function resetUserPassword(userId) {
    try {
        const supabase = await getSupabase(window);
        const { data: user, error: userError } = await supabase
            .from("user_management")
            .select("email")
            .eq("user_id", userId)
            .single();

        if (userError) throw userError;

        const result = await resetPasswordDirectly(user.email);

        if (result.success) {
            await logAuditEvent("Password reset initiated", userId);
            showMessage(result.message, "success");
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        showError("Error resetting password:", error);
    }
}

async function removeUser(userId) {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
        const supabase = await getSupabase(window);
        
        // Delete user company assignments first
        await supabase
            .from("user_companies")
            .delete()
            .eq("user_id", userId);

        // Then delete the user
        const { error } = await supabase
            .from("user_management")
            .delete()
            .eq("user_id", userId);

        if (error) throw error;

        await logAuditEvent("User deleted", userId);
        showMessage("User removed successfully", "success");
        loadUsers();
    } catch (error) {
        showError("Error removing user:", error);
    }
}

// Initialize the page
window.addEventListener("load", async function () {
    console.log("Page initialization started");
    try {
        const authResult = await checkAuth();
        console.log("Auth check result:", authResult);
        
        if (!window.isAdmin()) {
            console.log("User is not admin, redirecting");
            window.location.href = "/00100-home.html"; // Updated home path
            return;
        }
        
        console.log("User is admin, proceeding with initialization");
        
        // Load initial data
        await loadUsers();
        await loadRoles();
        
        // Update role select in create user form
        const roleSelect = document.getElementById("newUserRole");
        roleSelect.innerHTML = '<option value="">Select Role</option>' + await getRoleOptions();
        
        console.log("Page initialization completed successfully");
    } catch (error) {
        console.error("Initialization error:", error);
        showError("Failed to initialize user management:", error);
    }
});

// Export functions that need to be accessed from HTML
window.showError = showError;
window.showMessage = showMessage;
window.showTab = showTab;
window.loadUsers = loadUsers;
window.createUser = createUser;
window.toggleUserStatus = toggleUserStatus;
window.resetUserPassword = resetUserPassword;
window.removeUser = removeUser;

export {
    showError,
    showMessage,
    showTab,
    loadUsers,
    createUser,
    toggleUserStatus,
    resetUserPassword,
    removeUser
};
