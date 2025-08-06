/**
 * User Signup Component
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import authCore from "@common/js/auth/00175-auth-core.js";
import { log } from "@common/js/other/00200-all-common.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { checkPasswordStrength, showError as showAuthError } from "@common/js/auth/00175-auth-utils.js";

export const UserSignup = () => {
  const { t } = useTranslation('0150-signup');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    role: ''
  });
  const [passwordStrength, setPasswordStrength] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (name === 'password') {
      setPasswordStrength(checkPasswordStrength(value));
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { email, password, confirmPassword, role } = formData;

    // Validate passwords match
    if (password !== confirmPassword) {
      showAuthError('Passwords do not match', t, '0150-signup', setError);
      return;
    }

    // Validate password strength
    if (checkPasswordStrength(password) === "weak") {
      showAuthError('Password is too weak', t, '0150-signup', setError);
      return;
    }

    try {
      log(`🔄 [0150] ${t('signup.messages.creatingAccount')}`);
      const result = await authCore.signup(email, password, role);
      if (result.success) {
        setSuccess(t('signup.success.accountCreated'));
        log(`✅ [0150] ${t('signup.messages.redirecting')}`);
        setTimeout(() => {
          window.location.href = "../0100-user-login/00100-user-login.html";
        }, 5000);
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      log("❌ [0150] Signup error:", error);
      showAuthError(error.message, t, '0150-signup', setError);
    }
  };

  // Initialize component
  useEffect(() => {
    const init = async () => {
      try {
        if (!settingsManager.isInitialized) {
          await settingsManager.initialize();
        }
        setLoading(false);
      } catch (error) {
        log("❌ [0150] Error initializing signup page:", error);
        showAuthError(error.message, t, '0150-signup', setError);
        setLoading(false);
      }
    };
    init();
  }, []);

  if (loading) {
    return (
      <div className="container mt-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Navigation Accordion */}
      <AccordionComponent settingsManager={settingsManager} />

      {/* Main Content */}
      <div className="content-wrapper">
        <div className="main-content">
          <div className="container">
            <div className="header">
              <h1>{t('signup.title')}</h1>
            </div>
            <div className="content">
              <form id="signupForm" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="email">{t('signup.form.email')}</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">{t('signup.form.password')}</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                  />
                  {passwordStrength && (
                    <div className={`password-strength ${passwordStrength}`}>
                      {t('signup.passwordStrength.prefix')} {t(`signup.passwordStrength.${passwordStrength}`)}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">{t('signup.form.confirmPassword')}</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="role">{t('signup.form.role')}</label>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">{t('signup.form.selectRole')}</option>
                    <option value="user">{t('signup.form.roles.user')}</option>
                    <option value="admin">{t('signup.form.roles.admin')}</option>
                  </select>
                </div>

                <button type="submit">{t('signup.form.submit')}</button>

                {error && (
                  <div id="errorMessage" className="error-message" style={{ display: 'block' }}>
                    {error}
                  </div>
                )}

                {success && (
                  <div id="successMessage" className="success-message" style={{ display: 'block' }}>
                    {success}
                  </div>
                )}

                <div className="links">
                  <a href="../0100-user-login/00100-user-login.html">{t('signup.links.login')}</a>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
