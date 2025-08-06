console.log('[LOGIN-PAGE] 2. Loading 0100-LoginForm.js');
import React, { useState, useCallback, useEffect } from 'react';
import { signInWithGoogle } from '@common/js/auth/00100-auth-core.js'; // Import the specific function
import { environment } from '@common/js/config/00200-environment.js'; // Import environment config

const TIMEOUT_MS = 30000; // 30 second timeout

const LoginForm = ({ onSubmit, onError }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Cleanup effect
  useEffect(() => {
    return () => {
      setError(null);
      setIsLoading(false);
    };
  }, []);

  // Simplified error handling
  const handleError = useCallback((error) => {
    const message = error?.message || 'An unexpected error occurred.';
    setError(message);
    setIsLoading(false);
    // Pass the raw error or just the message up if needed
    onError?.(message);
  }, [onError]);

  const handleGoogleLogin = useCallback(async (e) => {
    e.preventDefault();
    if (isLoading) return;

    // Use imported environment object instead of process.env
    console.log('[AUTH DEBUG] Google auth configuration:', {
      clientId: environment.google.clientId,
      hasClientSecret: !!environment.google.clientSecret, // Check if secret exists in config
      redirectUri: environment.google.redirectUri,
      timestamp: new Date().toISOString()
    });

    const timeoutId = setTimeout(() => {
      handleError(new Error('Login timeout. Please try again.'));
    }, TIMEOUT_MS);

    setIsLoading(true);
    setError(null);
    
    try {
      // Call the imported function
      await signInWithGoogle();
      // Supabase handles redirection via onAuthStateChange
    } catch (err) {
      handleError(err);
    } finally {
      clearTimeout(timeoutId);
    }
  }, [isLoading, handleError]);

  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (isLoading) return;

    const timeoutId = setTimeout(() => {
      handleError(new Error('Login timeout. Please try again.'));
    }, TIMEOUT_MS);

    setIsLoading(true);
    setError(null);
    
    try {
      // Call the onSubmit prop passed from the parent index.js
      await onSubmit(credentials);
      // Parent component handles Supabase call and error state
    } catch (error) {
      // Error should be handled by the parent's catch block via onSubmit
      // setError is handled by the parent via the error prop
      console.error("Error during form submission:", error);
    } finally {
      clearTimeout(timeoutId);
      setIsLoading(false); // Still manage local loading state
    }
  }, [credentials, isLoading, onSubmit]); // Depend on onSubmit prop

  return (
    <form onSubmit={handleSubmit} className="login-form">
      <div className="login-header">
        <h1>Construct.AI</h1>
        <p>Sign in to continue</p>
      </div>

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          <span className="error-text">{error}</span>
        </div>
      )}
      
      <button 
        type="button" 
        className={`A-0100-google-login-button ${isLoading ? 'loading' : ''}`}
        onClick={handleGoogleLogin}
        disabled={isLoading}
      >
        <img src="/assets/icons/google.svg" alt="Google" />
        <span className="button-text">
          {isLoading ? (
            <>
              <span className="loading-spinner"></span>
              Signing in...
            </>
          ) : (
            'Sign in with Google'
          )}
        </span>
      </button>

      <div className="divider">
        <span>or</span>
      </div>

      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          type="email"
          id="email"
          name="email"
          value={credentials.email}
          onChange={handleChange}
          required
          autoComplete="username"
        />
      </div>

      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input
          type="password"
          id="password"
          name="password"
          value={credentials.password}
          onChange={handleChange}
          required
          autoComplete="current-password"
        />
      </div>

      <button 
        type="submit" 
        className={`login-button ${isLoading ? 'loading' : ''}`}
        disabled={isLoading}
      >
        <span className="button-text">
          {isLoading ? (
            <>
              <span className="loading-spinner"></span>
              Logging in...
            </>
          ) : (
            'Login'
          )}
        </span>
      </button>

      <div className="form-footer">
        <a href="#forgot-password" className="forgot-password">
          Forgot Password?
        </a>
        <a href="#signup" className="signup-link">
          Don't have an account? Sign up
        </a>
      </div>
    </form>
  );
};

export default LoginForm;
