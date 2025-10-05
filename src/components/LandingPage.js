import React, { useState } from 'react';
import { availableDomains, purchaseDomain } from '../services/domainService';
import { useAuth } from '../contexts/AuthContext';
import Auth from './Auth';
import PaymentProcessor from './PaymentProcessor';
import './LandingPage.css';

const LandingPage = ({ onPurchaseAttempt, onGoToDashboard }) => {
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const { user } = useAuth();

  const handlePurchaseClick = (domain) => {
    if (!user) {
      setSelectedDomain(domain);
      setShowAuth(true);
    } else {
      setSelectedDomain(domain);
      setShowPayment(true);
    }
  };

  const handleAuthSuccess = () => {
    setShowAuth(false);
    if (selectedDomain) {
      setShowPayment(true);
    }
  };

  const handlePaymentSuccess = async () => {
    try {
      const result = await purchaseDomain(user.uid, selectedDomain, user.displayName);
      setShowPayment(false);
      setSelectedDomain(null);
      onPurchaseAttempt?.(result);
    } catch (error) {
      console.error('Purchase error:', error);
      setShowPayment(false);
    }
  };

  const handlePaymentCancel = () => {
    setShowPayment(false);
    setSelectedDomain(null);
  };

  if (showPayment && selectedDomain) {
    return (
      <PaymentProcessor 
        domain={selectedDomain}
        onSuccess={handlePaymentSuccess}
        onCancel={handlePaymentCancel}
      />
    );
  }

  if (showAuth) {
    return (
      <div className="auth-overlay">
        <div className="auth-modal">
          <div className="auth-modal-header">
            <h3>Register to Purchase Domain</h3>
            <button 
              className="close-auth-btn"
              onClick={() => setShowAuth(false)}
            >
              ×
            </button>
          </div>
          <div className="selected-domain-info">
            <p>You're about to purchase: <strong>{selectedDomain?.name}</strong></p>
            <p>Price: <strong>₹{selectedDomain?.price}/year</strong></p>
          </div>
          <Auth onSuccess={handleAuthSuccess} />
        </div>
      </div>
    );
  }

  return (
    <div className="landing-container">
      <header className="landing-header">
        <div className="header-content">
          <div className="logo-section">
            <h1>🛡️ CyberShield</h1>
            <p>Secure Domain Registration & Threat Monitoring</p>
          </div>
          {user && (
            <div className="user-section">
              <div className="user-avatar">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="11" fill="#667eea" stroke="#fff" strokeWidth="2"/>
                  <circle cx="12" cy="8" r="3" fill="#fff"/>
                  <path d="M6.5 18.5c0-3.5 2.5-6.5 5.5-6.5s5.5 3 5.5 6.5" fill="#fff"/>
                </svg>
              </div>
              <span>{user.displayName}</span>
              <button 
                className="profile-btn"
                onClick={onGoToDashboard}
              >
                My Profile
              </button>
            </div>
          )}
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-content">
          <h2>Secure Your Digital Presence</h2>
          <p>Register premium cybersecurity domains with built-in threat monitoring</p>
          <div className="hero-features">
            <div className="feature-item">
              <span className="feature-icon">🔒</span>
              <span>SSL Security</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">⚡</span>
              <span>Real-time Monitoring</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🛡️</span>
              <span>Threat Protection</span>
            </div>
          </div>
        </div>
      </section>

      <section className="domains-section">
        <div className="section-header">
          <h2>Available Domains</h2>
          <p>Choose from our premium selection of cybersecurity domains</p>
        </div>

        <div className="domains-showcase">
          {availableDomains.map((domain) => (
            <div key={domain.id} className="domain-showcase-card">
              <div className="domain-showcase-header">
                <h3 className="domain-showcase-name">{domain.name}</h3>
                <div className="domain-showcase-price">₹{domain.price}<span>/year</span></div>
              </div>
              
              <p className="domain-showcase-description">{domain.description}</p>
              
              <div className="domain-showcase-features">
                <h4>What's Included:</h4>
                <ul>
                  {domain.features.map((feature, index) => (
                    <li key={index}>{feature}</li>
                  ))}
                </ul>
              </div>
              
              <button
                className="purchase-showcase-btn"
                onClick={() => handlePurchaseClick(domain)}
              >
                {user ? 'Purchase Now' : 'Register & Purchase'}
              </button>
            </div>
          ))}\n        </div>
      </section>

      <section className="why-choose-section">
        <div className="why-choose-content">
          <h2>Why Choose CyberShield?</h2>
          <div className="benefits-grid">
            <div className="benefit-item">
              <div className="benefit-icon">🌐</div>
              <h3>Premium Domains</h3>
              <p>Hand-picked cybersecurity domain names that build trust and credibility</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">🔍</div>
              <h3>Threat Monitoring</h3>
              <p>Real-time monitoring and alerts for all cybersecurity threats</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">⚙️</div>
              <h3>DNS Management</h3>
              <p>Full DNS control with simulated environment for testing</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">📧</div>
              <h3>Email Forwarding</h3>
              <p>Professional email forwarding included with all domains</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">🔐</div>
              <h3>SSL Certificates</h3>
              <p>Free SSL certificates for secure communications</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">📞</div>
              <h3>24/7 Support</h3>
              <p>Round-the-clock technical support from security experts</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>🛡️ CyberShield</h4>
            <p>Protecting your digital assets with premium domain registration and advanced threat monitoring.</p>
          </div>
          <div className="footer-section">
            <h4>Features</h4>
            <ul>
              <li>Domain Registration</li>
              <li>Threat Monitoring</li>
              <li>DNS Management</li>
              <li>SSL Certificates</li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Support</h4>
            <ul>
              <li>24/7 Help Desk</li>
              <li>Documentation</li>
              <li>Security Updates</li>
              <li>Best Practices</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2025 CyberShield. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;