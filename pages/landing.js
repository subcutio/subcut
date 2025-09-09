import React from 'react';
import Head from 'next/head';
import Link from 'next/link';

export default function Landing() {
  return (
    <>
      <Head>
        <title>Vibbly - Professional Video Tools</title>
        <meta name="description" content="Transform your videos with professional editing tools. Cut, resize, generate captions, and more - all in one powerful platform." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="landing-page">
        {/* Navigation */}
        <nav className="nav">
          <div className="nav-container">
            <div className="nav-logo">
              <span className="logo-text">Vibbly</span>
            </div>
            <div className="nav-links">
              <a href="#features" className="nav-link">Features</a>
              <a href="#pricing" className="nav-link">Pricing</a>
              <a href="#contact" className="nav-link">Contact</a>
            </div>
            <div className="nav-actions">
              <Link href="/" className="btn btn-outline">Sign In</Link>
              <Link href="/" className="btn btn-primary">Get Started</Link>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="hero">
          <div className="hero-container">
            <div className="hero-content">
              <div className="hero-badge">
                <span className="badge-text">✨ New AI Features</span>
              </div>
              <h1 className="hero-title">
                Professional Video Tools
                <span className="gradient-text"> Made Simple</span>
              </h1>
              <p className="hero-description">
                Transform your videos with powerful AI-driven tools. Cut, resize, generate captions, 
                create thumbnails, and more - all in one intuitive platform.
              </p>
              <div className="hero-actions">
                <Link href="/" className="btn btn-primary btn-large">
                  Start Creating
                  <span className="btn-icon">→</span>
                </Link>
                <button className="btn btn-ghost btn-large">
                  <span className="play-icon">▶</span>
                  Watch Demo
                </button>
              </div>
              <div className="hero-stats">
                <div className="stat">
                  <span className="stat-number">10K+</span>
                  <span className="stat-label">Videos Processed</span>
                </div>
                <div className="stat">
                  <span className="stat-number">99.9%</span>
                  <span className="stat-label">Uptime</span>
                </div>
                <div className="stat">
                  <span className="stat-number">5★</span>
                  <span className="stat-label">User Rating</span>
                </div>
              </div>
            </div>
            <div className="hero-visual">
              <div className="dashboard-mockup">
                <div className="mockup-header">
                  <div className="mockup-dots">
                    <span className="dot red"></span>
                    <span className="dot yellow"></span>
                    <span className="dot green"></span>
                  </div>
                  <div className="mockup-title">Vibbly Dashboard</div>
                </div>
                <div className="mockup-content">
                  <div className="mockup-sidebar">
                    <div className="sidebar-item active">
                      <span className="item-icon">✂️</span>
                      <span className="item-text">Video Trimming</span>
                    </div>
                    <div className="sidebar-item">
                      <span className="item-icon">📝</span>
                      <span className="item-text">Auto Captions</span>
                    </div>
                    <div className="sidebar-item">
                      <span className="item-icon">📱</span>
                      <span className="item-text">Social Captions</span>
                    </div>
                    <div className="sidebar-item">
                      <span className="item-icon">📐</span>
                      <span className="item-text">Video Resizing</span>
                    </div>
                  </div>
                  <div className="mockup-main">
                    <div className="upload-area">
                      <div className="upload-icon">📁</div>
                      <div className="upload-text">Drop your video here</div>
                    </div>
                    <div className="controls">
                      <div className="control-group">
                        <label>Start Time</label>
                        <input type="text" value="1:30" readOnly />
                      </div>
                      <div className="control-group">
                        <label>End Time</label>
                        <input type="text" value="2:22" readOnly />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="floating-card card-1">
                <div className="card-icon">⚡</div>
                <div className="card-content">
                  <div className="card-title">Lightning Fast</div>
                  <div className="card-subtitle">Process in seconds</div>
                </div>
              </div>
              <div className="floating-card card-2">
                <div className="card-icon">🎯</div>
                <div className="card-content">
                  <div className="card-title">AI Powered</div>
                  <div className="card-subtitle">Smart automation</div>
                </div>
              </div>
              <div className="floating-card card-3">
                <div className="card-icon">🔒</div>
                <div className="card-content">
                  <div className="card-title">Secure</div>
                  <div className="card-subtitle">Your data is safe</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="features">
          <div className="features-container">
            <div className="section-header">
              <div className="section-badge">
                <span className="badge-text">Features</span>
              </div>
              <h2 className="section-title">Everything You Need to Create Amazing Videos</h2>
              <p className="section-description">
                Powerful tools designed for creators, marketers, and professionals
              </p>
            </div>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">✂️</div>
                <h3 className="feature-title">Video Trimming</h3>
                <p className="feature-description">
                  Cut and trim videos with precision timestamps. Perfect for creating highlights and removing unwanted content.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📝</div>
                <h3 className="feature-title">Auto Captions</h3>
                <p className="feature-description">
                  Generate accurate SRT subtitle files and transcripts using advanced AI technology.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📱</div>
                <h3 className="feature-title">Social Captions</h3>
                <p className="feature-description">
                  Create engaging social media captions that drive engagement and boost your reach.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📐</div>
                <h3 className="feature-title">Video Resizing</h3>
                <p className="feature-description">
                  Resize videos for different platforms with smart cropping and aspect ratio optimization.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">📺</div>
                <h3 className="feature-title">YouTube Downloader</h3>
                <p className="feature-description">
                  Download high-quality videos from YouTube for editing and repurposing content.
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">🖼️</div>
                <h3 className="feature-title">Thumbnail Generator</h3>
                <p className="feature-description">
                  Create eye-catching thumbnails that increase click-through rates and engagement.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="cta">
          <div className="cta-container">
            <div className="cta-content">
              <h2 className="cta-title">Ready to Transform Your Videos?</h2>
              <p className="cta-description">
                Join thousands of creators who trust Vibbly for their video editing needs.
              </p>
              <div className="cta-actions">
                <Link href="/" className="btn btn-primary btn-large">
                  Get Started Free
                  <span className="btn-icon">→</span>
                </Link>
                <p className="cta-note">No credit card required • Start in seconds</p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="footer">
          <div className="footer-container">
            <div className="footer-content">
              <div className="footer-brand">
                <span className="logo-text">Vibbly</span>
                <p className="footer-description">
                  Professional video tools for creators, marketers, and professionals.
                </p>
              </div>
              <div className="footer-links">
                <div className="footer-column">
                  <h4 className="footer-title">Product</h4>
                  <a href="#features" className="footer-link">Features</a>
                  <a href="#pricing" className="footer-link">Pricing</a>
                  <a href="#" className="footer-link">API</a>
                </div>
                <div className="footer-column">
                  <h4 className="footer-title">Support</h4>
                  <a href="#" className="footer-link">Help Center</a>
                  <a href="#" className="footer-link">Contact</a>
                  <a href="#" className="footer-link">Status</a>
                </div>
                <div className="footer-column">
                  <h4 className="footer-title">Company</h4>
                  <a href="#" className="footer-link">About</a>
                  <a href="#" className="footer-link">Blog</a>
                  <a href="#" className="footer-link">Careers</a>
                </div>
              </div>
            </div>
            <div className="footer-bottom">
              <p className="footer-copyright">© 2024 Vibbly. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>

      <style jsx>{`
        .landing-page {
          min-height: 100vh;
          background: #0a0a0a;
          color: #ffffff;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        /* Navigation */
        .nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          background: rgba(10, 10, 10, 0.8);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          z-index: 1000;
        }

        .nav-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1rem 2rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .nav-logo .logo-text {
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffffff;
        }

        .nav-links {
          display: flex;
          gap: 2rem;
        }

        .nav-link {
          color: #a1a1aa;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.2s ease;
        }

        .nav-link:hover {
          color: #ffffff;
        }

        .nav-actions {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        /* Buttons */
        .btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s ease;
          border: none;
          cursor: pointer;
          font-size: 0.875rem;
        }

        .btn-primary {
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          color: white;
        }

        .btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
        }

        .btn-outline {
          background: transparent;
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .btn-outline:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.3);
        }

        .btn-ghost {
          background: transparent;
          color: #a1a1aa;
        }

        .btn-ghost:hover {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.1);
        }

        .btn-large {
          padding: 1rem 2rem;
          font-size: 1rem;
        }

        .btn-icon {
          transition: transform 0.2s ease;
        }

        .btn:hover .btn-icon {
          transform: translateX(2px);
        }

        /* Hero Section */
        .hero {
          padding: 8rem 2rem 4rem;
          background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%);
          position: relative;
          overflow: hidden;
        }

        .hero::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: radial-gradient(circle at 20% 80%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
                      radial-gradient(circle at 80% 20%, rgba(139, 92, 246, 0.1) 0%, transparent 50%);
        }

        .hero-container {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
          position: relative;
          z-index: 1;
        }

        .hero-badge {
          display: inline-block;
          margin-bottom: 1rem;
        }

        .badge-text {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 500;
          border: 1px solid rgba(59, 130, 246, 0.2);
        }

        .hero-title {
          font-size: 3.5rem;
          font-weight: 800;
          line-height: 1.1;
          margin: 0 0 1.5rem 0;
          color: #ffffff;
        }

        .gradient-text {
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-description {
          font-size: 1.25rem;
          color: #a1a1aa;
          line-height: 1.6;
          margin: 0 0 2rem 0;
        }

        .hero-actions {
          display: flex;
          gap: 1rem;
          margin-bottom: 3rem;
        }

        .play-icon {
          font-size: 0.75rem;
        }

        .hero-stats {
          display: flex;
          gap: 2rem;
        }

        .stat {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .stat-number {
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffffff;
        }

        .stat-label {
          font-size: 0.875rem;
          color: #a1a1aa;
        }

        /* Hero Visual */
        .hero-visual {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .dashboard-mockup {
          width: 400px;
          height: 300px;
          background: #1a1a1a;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
        }

        .mockup-header {
          background: #2a2a2a;
          padding: 1rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .mockup-dots {
          display: flex;
          gap: 0.5rem;
        }

        .dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }

        .dot.red { background: #ff5f56; }
        .dot.yellow { background: #ffbd2e; }
        .dot.green { background: #27ca3f; }

        .mockup-title {
          color: #ffffff;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .mockup-content {
          display: flex;
          height: calc(100% - 60px);
        }

        .mockup-sidebar {
          width: 120px;
          background: #1a1a1a;
          border-right: 1px solid rgba(255, 255, 255, 0.1);
          padding: 1rem 0;
        }

        .sidebar-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 0.75rem;
          color: #a1a1aa;
          font-size: 0.75rem;
          gap: 0.25rem;
        }

        .sidebar-item.active {
          color: #3b82f6;
          background: rgba(59, 130, 246, 0.1);
        }

        .item-icon {
          font-size: 1rem;
        }

        .mockup-main {
          flex: 1;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .upload-area {
          flex: 1;
          background: #2a2a2a;
          border: 2px dashed rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .upload-icon {
          font-size: 1.5rem;
          color: #a1a1aa;
        }

        .upload-text {
          color: #a1a1aa;
          font-size: 0.875rem;
        }

        .controls {
          display: flex;
          gap: 1rem;
        }

        .control-group {
          flex: 1;
        }

        .control-group label {
          display: block;
          color: #a1a1aa;
          font-size: 0.75rem;
          margin-bottom: 0.25rem;
        }

        .control-group input {
          width: 100%;
          background: #2a2a2a;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 4px;
          padding: 0.5rem;
          color: #ffffff;
          font-size: 0.75rem;
        }

        .floating-card {
          position: absolute;
          background: rgba(26, 26, 26, 0.9);
          backdrop-filter: blur(20px);
          padding: 1rem;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          align-items: center;
          gap: 0.75rem;
          animation: float 3s ease-in-out infinite;
        }

        .card-1 {
          top: -20px;
          right: -20px;
          animation-delay: 0s;
        }

        .card-2 {
          bottom: 20px;
          left: -40px;
          animation-delay: 1s;
        }

        .card-3 {
          top: 50%;
          right: -60px;
          animation-delay: 2s;
        }

        .card-icon {
          font-size: 1.25rem;
        }

        .card-title {
          font-size: 0.875rem;
          font-weight: 600;
          color: #ffffff;
        }

        .card-subtitle {
          font-size: 0.75rem;
          color: #a1a1aa;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }

        /* Features Section */
        .features {
          padding: 6rem 2rem;
          background: #0a0a0a;
        }

        .features-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .section-header {
          text-align: center;
          margin-bottom: 4rem;
        }

        .section-badge {
          display: inline-block;
          margin-bottom: 1rem;
        }

        .section-title {
          font-size: 2.5rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 1rem 0;
        }

        .section-description {
          font-size: 1.125rem;
          color: #a1a1aa;
          margin: 0;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 2rem;
        }

        .feature-card {
          padding: 2rem;
          background: rgba(26, 26, 26, 0.5);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.2s ease;
        }

        .feature-card:hover {
          transform: translateY(-4px);
          border-color: rgba(59, 130, 246, 0.3);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
        }

        .feature-icon {
          font-size: 2rem;
          margin-bottom: 1rem;
        }

        .feature-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: #ffffff;
          margin: 0 0 0.75rem 0;
        }

        .feature-description {
          color: #a1a1aa;
          line-height: 1.6;
          margin: 0;
        }

        /* CTA Section */
        .cta {
          padding: 6rem 2rem;
          background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
          position: relative;
        }

        .cta::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 70%);
        }

        .cta-container {
          max-width: 800px;
          margin: 0 auto;
          text-align: center;
          position: relative;
          z-index: 1;
        }

        .cta-title {
          font-size: 2.5rem;
          font-weight: 700;
          margin: 0 0 1rem 0;
          color: #ffffff;
        }

        .cta-description {
          font-size: 1.125rem;
          color: #a1a1aa;
          margin: 0 0 2rem 0;
        }

        .cta-actions {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .cta-note {
          color: #71717a;
          font-size: 0.875rem;
          margin: 0;
        }

        /* Footer */
        .footer {
          background: #0a0a0a;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          padding: 3rem 2rem 1rem;
        }

        .footer-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .footer-content {
          display: grid;
          grid-template-columns: 1fr 2fr;
          gap: 3rem;
          margin-bottom: 2rem;
        }

        .footer-brand .logo-text {
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffffff;
        }

        .footer-description {
          color: #a1a1aa;
          margin: 0.5rem 0 0 0;
        }

        .footer-links {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }

        .footer-title {
          font-size: 0.875rem;
          font-weight: 600;
          color: #ffffff;
          margin: 0 0 1rem 0;
        }

        .footer-link {
          display: block;
          color: #a1a1aa;
          text-decoration: none;
          margin-bottom: 0.5rem;
          transition: color 0.2s ease;
        }

        .footer-link:hover {
          color: #ffffff;
        }

        .footer-bottom {
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          padding-top: 1rem;
          text-align: center;
        }

        .footer-copyright {
          color: #71717a;
          font-size: 0.875rem;
          margin: 0;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .nav-links {
            display: none;
          }

          .hero-container {
            grid-template-columns: 1fr;
            gap: 2rem;
            text-align: center;
          }

          .hero-title {
            font-size: 2.5rem;
          }

          .hero-actions {
            flex-direction: column;
            align-items: center;
          }

          .hero-stats {
            justify-content: center;
          }

          .features-grid {
            grid-template-columns: 1fr;
          }

          .footer-content {
            grid-template-columns: 1fr;
            gap: 2rem;
          }

          .footer-links {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}