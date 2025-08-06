// Company management functionality

async function getCompanies() {
    try {
        const supabase = await getSupabase(window);
        const { data: companies, error } = await supabase
            .from("companies")
            .select("*")
            .eq("active", true);

        if (error) throw error;
        return companies;
    } catch (error) {
        console.error("Error fetching companies:", error);
        return [];
    }
}

async function updateUserCompanies(userId, selectElement) {
    try {
        const supabase = await getSupabase(window);
        const selectedCompanyIds = Array.from(selectElement.selectedOptions).map(option => option.value);

        // Delete existing company assignments
        await supabase
            .from("user_companies")
            .delete()
            .eq("user_id", userId);

        // Insert new company assignments
        if (selectedCompanyIds.length > 0) {
            const { error } = await supabase
                .from("user_companies")
                .insert(selectedCompanyIds.map(companyId => ({
                    user_id: userId,
                    company_id: companyId
                })));

            if (error) throw error;
        }

        await logAuditEvent("User companies updated", userId);
        showMessage("Companies updated successfully", "success");
    } catch (error) {
        showError("Error updating user companies:", error);
    }
}

async function getUserCompanies(userId) {
    try {
        const supabase = await getSupabase(window);
        const { data: userCompanies, error } = await supabase
            .from("user_companies")
            .select("company_id")
            .eq("user_id", userId);

        if (error) throw error;
        return userCompanies.map(uc => uc.company_id);
    } catch (error) {
        console.error("Error fetching user companies:", error);
        return [];
    }
}

async function getDefaultCompany(userId) {
    try {
        const supabase = await getSupabase(window);
        const { data: userCompanies, error } = await supabase
            .from("user_companies")
            .select("company_id")
            .eq("user_id", userId)
            .order('created_at', { ascending: false })
            .limit(1);

        if (error) throw error;
        return userCompanies.length > 0 ? userCompanies[0].company_id : null;
    } catch (error) {
        console.error("Error fetching default company:", error);
        return null;
    }
}

// Function to filter company dropdown based on user's assigned companies
async function filterCompanyDropdown(dropdownId, userId) {
    try {
        const dropdown = document.getElementById(dropdownId);
        if (!dropdown) return;

        const userCompanyIds = await getUserCompanies(userId);
        const defaultCompanyId = await getDefaultCompany(userId);

        // Hide all options first
        Array.from(dropdown.options).forEach(option => {
            const companyId = option.value;
            if (companyId && !userCompanyIds.includes(companyId)) {
                option.style.display = 'none';
            } else {
                option.style.display = '';
            }
        });

        // Set default value if available
        if (defaultCompanyId) {
            dropdown.value = defaultCompanyId;
        }
    } catch (error) {
        console.error("Error filtering company dropdown:", error);
    }
}

// Export functions that need to be accessed from HTML
window.getCompanies = getCompanies;
window.updateUserCompanies = updateUserCompanies;
window.getUserCompanies = getUserCompanies;
window.getDefaultCompany = getDefaultCompany;
window.filterCompanyDropdown = filterCompanyDropdown;

export {
    getCompanies,
    updateUserCompanies,
    getUserCompanies,
    getDefaultCompany,
    filterCompanyDropdown
};
