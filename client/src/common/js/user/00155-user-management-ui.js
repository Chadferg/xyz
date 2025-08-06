import { getSupabase } from "../auth/00175-supabase-client.js";
import { isAdmin, hasPermission } from "../auth/00175-auth-roles.js";
import { log } from "../other/00200-all-common.js";

/**
 * Initialize user management UI
 */
export async function initUserManagement() {
    try {
        const supabase = await getSupabase();
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
            throw sessionError;
        }

        if (!session) {
            window.location.href = '/login';
            return;
        }

        const isUserAdmin = await isAdmin();
        if (!isUserAdmin) {
            const hasAccess = await hasPermission('manage:users');
            if (!hasAccess) {
                console.log("User is not admin, redirecting");
                window.location.href = '/00100-home.html'; // Updated home path
                return;
            }
        } // Added missing closing brace for the outer if

        // Initialize UI components
        setupEventListeners();
        await loadUsers();
        
    } catch (error) {
        log('User management initialization error:', error);
        window.location.href = '/login';
    }
}

/**
 * Set up event listeners for user management UI
 */
function setupEventListeners() {
    const userForm = document.getElementById('userForm');
    if (userForm) {
        userForm.addEventListener('submit', handleUserSubmit);
    }

    const userList = document.getElementById('userList');
    if (userList) {
        userList.addEventListener('click', handleUserAction);
    }
}

/**
 * Load and display users
 */
async function loadUsers() {
    try {
        const supabase = await getSupabase();
        const { data: users, error } = await supabase
            .from('users')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            throw error;
        }

        displayUsers(users);
    } catch (error) {
        log('Error loading users:', error);
        showError('Failed to load users');
    }
}

/**
 * Display users in the UI
 * @param {Array} users Array of user objects
 */
function displayUsers(users) {
    const userList = document.getElementById('userList');
    if (!userList) return;

    userList.innerHTML = users.map(user => `
        <div class="user-item" data-user-id="${user.id}">
            <div class="user-info">
                <span class="user-email">${user.email}</span>
                <span class="user-role">${user.role || 'User'}</span>
            </div>
            <div class="user-actions">
                <button class="edit-user">Edit</button>
                <button class="delete-user">Delete</button>
            </div>
        </div>
    `).join('');
}

/**
 * Handle user form submission
 * @param {Event} event Form submission event
 */
async function handleUserSubmit(event) {
    event.preventDefault();
    
    try {
        const formData = new FormData(event.target);
        const userData = {
            email: formData.get('email'),
            role: formData.get('role')
        };

        const supabase = await getSupabase();
        const { error } = await supabase
            .from('users')
            .upsert([userData]);

        if (error) {
            throw error;
        }

        await loadUsers();
        event.target.reset();
        showSuccess('User saved successfully');
    } catch (error) {
        log('Error saving user:', error);
        showError('Failed to save user');
    }
}

/**
 * Handle user action button clicks
 * @param {Event} event Click event
 */
async function handleUserAction(event) {
    const button = event.target;
    if (!button.matches('button')) return;

    const userId = button.closest('.user-item').dataset.userId;

    try {
        const supabase = await getSupabase();

        if (button.classList.contains('edit-user')) {
            // Handle edit
            const { data: user, error } = await supabase
                .from('users')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) {
                throw error;
            }

            // Populate form
            const form = document.getElementById('userForm');
            if (form) {
                form.elements.email.value = user.email;
                form.elements.role.value = user.role || '';
            }
        } else if (button.classList.contains('delete-user')) {
            // Handle delete
            const { error } = await supabase
                .from('users')
                .delete()
                .eq('id', userId);

            if (error) {
                throw error;
            }

            await loadUsers();
            showSuccess('User deleted successfully');
        }
    } catch (error) {
        log('Error handling user action:', error);
        showError('Failed to process user action');
    }
}

/**
 * Show success message
 * @param {string} message Success message
 */
function showSuccess(message) {
    const successElement = document.getElementById('successMessage');
    if (successElement) {
        successElement.textContent = message;
        successElement.style.display = 'block';
        setTimeout(() => {
            successElement.style.display = 'none';
        }, 3000);
    }
}

/**
 * Show error message
 * @param {string} message Error message
 */
function showError(message) {
    const errorElement = document.getElementById('errorMessage');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        setTimeout(() => {
            errorElement.style.display = 'none';
        }, 3000);
    }
}
