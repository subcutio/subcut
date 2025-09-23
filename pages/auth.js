import React, { useState, useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { AuthProvider, useAuth } from "../contexts/AuthContext";

function AuthContent() {
  const router = useRouter();
  const { 
    currentUser, 
    authError,
    signup, 
    login, 
    signInWithGoogle, 
    signInWithPhone,
    verifyPhoneNumber,
    completeMfaSignIn,
    resetPassword 
  } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [showMfa, setShowMfa] = useState(false);
  const [showPhoneVerification, setShowPhoneVerification] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    phoneNumber: "",
    verificationCode: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState(null);
  const [verificationId, setVerificationId] = useState("");

  // Set initial mode based on URL parameter
  useEffect(() => {
    const { mode } = router.query;
    if (mode === 'signup') {
      setIsLogin(false);
    } else if (mode === 'login') {
      setIsLogin(true);
    }
  }, [router.query]);

  // Redirect if already authenticated
  useEffect(() => {
    if (currentUser) {
      router.push('/app');
    }
  }, [currentUser, router]);

  // Show Firebase configuration error
  if (authError) {
    return (
      <div className="auth-container">
        <Head>
          <title>Firebase Configuration Error - VideoCraft</title>
        </Head>
        <div className="auth-card">
          <div className="auth-header">
            <h1>Configuration Error</h1>
            <p>Firebase authentication is not properly configured</p>
          </div>
          <div className="error-message">
            <strong>Error:</strong> {authError}
          </div>
          <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
            <h3>To fix this:</h3>
            <ol style={{ textAlign: 'left', margin: '10px 0' }}>
              <li>Make sure your <code>.env.local</code> file exists with Firebase configuration</li>
              <li>Enable Authentication in Firebase Console</li>
              <li>Enable Storage in Firebase Console</li>
              <li>Restart your development server</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  // Initialize reCAPTCHA
  useEffect(() => {
    if (typeof window !== 'undefined' && window.firebase) {
      const verifier = new window.firebase.auth.RecaptchaVerifier('recaptcha-container', {
        size: 'invisible',
        callback: () => {
          console.log('reCAPTCHA solved');
        }
      });
      setRecaptchaVerifier(verifier);
    }
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    
    try {
      if (isLogin) {
        const result = await login(formData.email, formData.password);
        
        if (result.requiresMFA) {
          setShowMfa(true);
          setSuccess("Please complete 2FA verification");
        } else {
          setSuccess("Login successful!");
          setTimeout(() => router.push('/'), 1000);
        }
      } else {
        await signup(formData.email, formData.password, formData.name);
        setSuccess("Account created successfully! Please check your email to verify your account.");
        setIsLogin(true);
        setFormData({ email: "", password: "", confirmPassword: "", name: "", phoneNumber: "", verificationCode: "" });
      }
    } catch (err) {
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
      setSuccess("Login successful!");
      setTimeout(() => router.push('/'), 1000);
    } catch (err) {
      setError(err.message || "Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneVerification = async () => {
    try {
      setLoading(true);
      const verificationId = await signInWithPhone(formData.phoneNumber, recaptchaVerifier);
      setVerificationId(verificationId);
      setShowPhoneVerification(true);
      setSuccess("Verification code sent to your phone");
    } catch (err) {
      setError(err.message || "Failed to send verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    try {
      setLoading(true);
      await completeMfaSignIn(verificationId, formData.verificationCode);
      setSuccess("2FA verification successful!");
      setTimeout(() => router.push('/'), 1000);
    } catch (err) {
      setError(err.message || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email) {
      setError("Please enter your email address");
      return;
    }
    
    try {
      setLoading(true);
      await resetPassword(formData.email);
      setSuccess("Password reset email sent! Check your inbox.");
    } catch (err) {
      setError(err.message || "Failed to send reset email");
    } finally {
      setLoading(false);
    }
  };

  if (showMfa) {
    return (
      <div className="auth-container">
        <Head>
          <title>2FA Verification - VideoCraft</title>
        </Head>
        <div className="auth-card">
          <div className="auth-header">
            <h1>Two-Factor Authentication</h1>
            <p>Enter your phone number to receive a verification code</p>
          </div>
          
          <form onSubmit={(e) => { e.preventDefault(); handlePhoneVerification(); }} className="auth-form">
            <div className="form-group">
              <label htmlFor="phoneNumber">Phone Number</label>
              <input
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                required
                placeholder="+1 (555) 123-4567"
              />
            </div>
            
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
            
            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? "Sending..." : "Send Verification Code"}
            </button>
          </form>
          
          <div id="recaptcha-container"></div>
        </div>
      </div>
    );
  }

  if (showPhoneVerification) {
    return (
      <div className="auth-container">
        <Head>
          <title>Verify Phone Number - VideoCraft</title>
        </Head>
        <div className="auth-card">
          <div className="auth-header">
            <h1>Verify Phone Number</h1>
            <p>Enter the 6-digit code sent to your phone</p>
          </div>
          
          <form onSubmit={(e) => { e.preventDefault(); handleVerifyCode(); }} className="auth-form">
            <div className="form-group">
              <label htmlFor="verificationCode">Verification Code</label>
              <input
                type="text"
                id="verificationCode"
                name="verificationCode"
                value={formData.verificationCode}
                onChange={handleChange}
                required
                placeholder="123456"
                maxLength="6"
              />
            </div>
            
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
            
            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? "Verifying..." : "Verify Code"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
        <Head>
          <title>VideoCraft Authentication</title>
          <meta name="description" content="Sign in or create an account" />
        </Head>

      <div className="auth-card">
        <div className="auth-header">
          <div className="logo">
            <div className="logo-icon">✦</div>
            <span className="logo-text">VideoCraft</span>
          </div>
          <p>Sign in to your account or create a new one</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
              <div className="form-group">
              <label htmlFor="name">Full Name</label>
                <input
                  type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          )}

          {isLogin && (
            <div className="form-group">
              <button 
                type="button" 
                onClick={handleForgotPassword}
                className="forgot-password"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? "Processing..." : (isLogin ? "Sign In" : "Create Account")}
          </button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <div className="social-login">
          <button 
            onClick={handleGoogleSignIn} 
            className="social-button google"
            disabled={loading}
          >
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>
        </div>

        <div className="auth-footer">
          <p>
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button 
              type="button" 
              onClick={() => setIsLogin(!isLogin)}
              className="auth-toggle"
            >
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </div>
      </div>

      <style jsx global>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        html, body {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          background: #000000;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        #__next {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          background: #000000;
        }
      `}</style>

      <style jsx>{`
        .auth-container {
          min-height: 100vh;
          height: 100vh;
          width: 100vw;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #000000;
          padding: 20px;
          margin: 0;
          box-sizing: border-box;
        }

        .auth-card {
          background: #1a1a1a;
          border-radius: 12px;
          border: 1px solid #333333;
          padding: 40px;
          width: 100%;
          max-width: 400px;
        }

        .auth-header {
          text-align: center;
          margin-bottom: 30px;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 10px;
        }

        .logo-icon {
          font-size: 1.75rem;
          color: #ffffff;
          font-weight: 400;
        }

        .logo-text {
          font-size: 1.75rem;
          font-weight: 600;
          color: #ffffff;
        }

        .auth-header p {
          color: #cccccc;
          margin: 0;
          font-size: 16px;
        }

        .auth-form {
          margin-bottom: 20px;
        }

        .form-group {
          margin-bottom: 20px;
        }

        .form-group label {
          display: block;
          margin-bottom: 8px;
          color: #cccccc;
          font-weight: 500;
        }

        .form-group input {
          width: 100%;
          padding: 12px 16px;
          background: #000000;
          border: 1px solid #333333;
          border-radius: 8px;
          color: #ffffff;
          font-size: 16px;
          transition: border-color 0.3s ease;
          box-sizing: border-box;
        }

        .form-group input:focus {
          outline: none;
          border-color: #555555;
        }

        .form-group input::placeholder {
          color: #666666;
        }

        .forgot-password {
          background: none;
          border: none;
          color: #cccccc;
          font-size: 14px;
          cursor: pointer;
          text-align: right;
          width: 100%;
        }

        .forgot-password:hover {
          text-decoration: underline;
        }

        .error-message {
          background: #fee;
          color: #c33;
          padding: 12px;
          border-radius: 8px;
          margin-bottom: 20px;
          border: 1px solid #fcc;
        }

        .success-message {
          background: #efe;
          color: #363;
          padding: 12px;
          border-radius: 8px;
          margin-bottom: 20px;
          border: 1px solid #cfc;
        }

        .auth-button {
          width: 100%;
          background: #ffffff;
          color: #000000;
          border: none;
          padding: 14px;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .auth-button:hover:not(:disabled) {
          background: #f0f0f0;
        }

        .auth-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .auth-divider {
          text-align: center;
          margin: 20px 0;
          position: relative;
        }

        .auth-divider::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          height: 1px;
          background: #333333;
        }

        .auth-divider span {
          background: #1a1a1a;
          padding: 0 20px;
          color: #cccccc;
          font-size: 14px;
        }

        .social-login {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 20px;
        }

        .social-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 12px;
          border: 1px solid #333333;
          border-radius: 8px;
          background: #000000;
          color: #ffffff;
          font-size: 16px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .social-button:hover:not(:disabled) {
          border-color: #555555;
          transform: translateY(-1px);
        }

        .social-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .social-button.google:hover:not(:disabled) {
          border-color: #4285F4;
        }

        .auth-footer {
          text-align: center;
        }

        .auth-footer p {
          color: #cccccc;
          margin: 0;
        }

        .auth-toggle {
          background: none;
          border: none;
          color: #ffffff;
          font-weight: 600;
          cursor: pointer;
          margin-left: 5px;
        }

        .auth-toggle:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}

export default function Auth() {
  return (
    <AuthProvider>
      <AuthContent />
    </AuthProvider>
  );
}