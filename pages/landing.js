import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';

export default function Landing() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleGetStarted = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
    router.push('/auth');
    }, 1000);
  };

  const handleSignIn = () => {
    router.push('/auth');
  };

  return (
    <>
      <Head>
        <title>SubCut - AI-Powered Video Editing</title>
        <meta name="description" content="Professional AI-powered video editing tools. Cut, resize, generate captions, and more - all in one powerful platform." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="landing-page">
        {/* Header */}
        <header className="header">
          <div className="header-container">
            <div className="header-left">
              <div className="logo">
                <div className="logo-icon">✦</div>
                <span className="logo-text">SubCut</span>
            </div>
            </div>
            <div className="header-right">
              <button 
                className="login-link"
                onClick={handleSignIn}
              >
                Already joined? Log in
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="main-content">
          <div className="content-container">
            {/* Left Section - Product Description */}
            <div className="left-section">
              <div className="left-content">
                <h1 className="main-heading">
                  SubCut is an AI-powered video editing web application that transforms your content creation workflow.
              </h1>
                <p className="sub-description">
                  It features intelligent auto-editing, smart scene detection, automated color correction, AI-generated captions, and professional-grade effects - all accessible through your browser.
                </p>
              </div>
            </div>

            {/* Right Section - Signup Form */}
            <div className="right-section">
              <div className="right-content">
                <h2 className="signup-heading">Try SubCut for Free</h2>
                <p className="signup-description">
                  Enter your email address to sign up and create a new organization for you and your collaborators.
                </p>
                
                <form className="signup-form" onSubmit={handleGetStarted}>
                  <div className="form-group">
                    <label htmlFor="email" className="form-label">Email</label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-input"
                      placeholder="name@example.com"
                      required
                    />
                  </div>
                <button 
                    type="submit"
                    className="get-started-btn"
                    disabled={isLoading}
                >
                    {isLoading ? 'Signing up...' : 'Get Started'}
                </button>
                </form>

                <p className="legal-text">
                  By continuing, you agree to our <a href="#" className="legal-link">Terms of Service</a> and <a href="#" className="legal-link">Privacy Policy</a>.
                </p>
              </div>
            </div>
          </div>
        </main>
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
          overflow: hidden;
        }

        #__next {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
        }
      `}</style>

      <style jsx>{`
        .landing-page {
          min-height: 100vh;
          height: 100vh;
          width: 100vw;
          background: #000000;
          color: #ffffff;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          margin: 0;
          padding: 0;
        }

        /* Header */
        .header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          background: #000000;
          border-bottom: 1px solid #333333;
          z-index: 1000;
          height: 60px;
          width: 100%;
        }

        .header-container {
          width: 100%;
          margin: 0;
          padding: 0 2rem;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-sizing: border-box;
        }

        .header-left {
          display: flex;
          align-items: center;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .logo-icon {
          font-size: 1.25rem;
          color: #ffffff;
          font-weight: 400;
        }

        .logo-text {
          font-size: 1.25rem;
          font-weight: 600;
          color: #ffffff;
        }

        .header-right {
          display: flex;
          align-items: center;
        }

        .login-link {
          background: none;
          border: none;
          color: #cccccc;
          font-size: 0.875rem;
          cursor: pointer;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .login-link:hover {
          color: #ffffff;
        }

        /* Main Content */
        .main-content {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding-top: 60px;
          height: calc(100vh - 60px);
          width: 100%;
          overflow: hidden;
        }

        .content-container {
          width: 100%;
          height: 100%;
          display: grid;
          grid-template-columns: 1fr 1fr;
          margin: 0;
          padding: 0;
        }

        /* Left Section */
        .left-section {
          background: linear-gradient(180deg, #0f0519 0%, #1a0d3a 50%, #0f0519 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          width: 100%;
          height: 100%;
          box-sizing: border-box;
        }

        .left-content {
          max-width: 500px;
          width: 100%;
        }

        .main-heading {
          font-size: 2.5rem;
          font-weight: 700;
          color: #ffffff;
          line-height: 1.2;
          margin: 0 0 2rem 0;
          text-align: left;
        }

        .sub-description {
          font-size: 1.125rem;
          color: #ffffff;
          line-height: 1.6;
          margin: 0;
          text-align: left;
        }

        /* Right Section */
        .right-section {
          background: #1a1a1a;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          width: 100%;
          height: 100%;
          box-sizing: border-box;
        }

        .right-content {
          max-width: 400px;
          width: 100%;
          text-align: center;
        }

        .signup-heading {
          font-size: 2rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 1rem 0;
          line-height: 1.2;
        }

        .signup-description {
          font-size: 1rem;
          color: #cccccc;
          margin: 0 0 2rem 0;
          line-height: 1.5;
        }

        /* Form */
        .signup-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          text-align: left;
          margin-bottom: 1.5rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: #cccccc;
        }

        .form-input {
          padding: 0.875rem 1rem;
          background: #000000;
          border: 1px solid #333333;
          border-radius: 6px;
          color: #ffffff;
          font-size: 1rem;
          transition: border-color 0.2s ease;
        }

        .form-input:focus {
          outline: none;
          border-color: #555555;
        }

        .form-input::placeholder {
          color: #666666;
        }

        .get-started-btn {
          background: #ffffff;
          color: #000000;
          border: none;
          padding: 0.875rem 1.5rem;
          border-radius: 6px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          width: 100%;
        }

        .get-started-btn:hover:not(:disabled) {
          background: #f0f0f0;
        }

        .get-started-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .legal-text {
          font-size: 0.75rem;
          color: #999999;
          margin: 0;
          line-height: 1.4;
        }

        .legal-link {
          color: #cccccc;
          text-decoration: none;
        }

        .legal-link:hover {
          text-decoration: underline;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .content-container {
            grid-template-columns: 1fr;
            height: 100%;
          }

          .left-section {
            padding: 1.5rem 1rem;
            height: 50%;
          }

          .right-section {
            padding: 1.5rem 1rem;
            height: 50%;
          }

          .main-heading {
            font-size: 2rem;
          }

          .signup-heading {
            font-size: 1.75rem;
          }

          .header-container {
            padding: 0 1rem;
          }
        }

        @media (max-width: 480px) {
          .main-heading {
            font-size: 1.75rem;
          }

          .signup-heading {
            font-size: 1.5rem;
          }

          .left-content,
          .right-content {
            max-width: 100%;
          }

          .left-section,
          .right-section {
            padding: 1rem;
          }
        }
      `}</style>
    </>
  );
}