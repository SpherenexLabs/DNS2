import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import DomainMarketplace from './components/DomainMarketplace';
import './App.css';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState('landing'); // 'landing', 'dashboard', 'marketplace'
  const [selectedDomainForPurchase, setSelectedDomainForPurchase] = useState(null);

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Loading CyberShield...</p>
      </div>
    );
  }

  const handlePurchaseAttempt = (domain) => {
    setSelectedDomainForPurchase(domain);
    setCurrentView('marketplace');
  };

  const handlePurchaseSuccess = (newDomain) => {
    setCurrentView('dashboard');
    setSelectedDomainForPurchase(null);
  };

  const handleGoToDashboard = () => {
    setCurrentView('dashboard');
  };

  const handleBackToLanding = () => {
    setCurrentView('landing');
    setSelectedDomainForPurchase(null);
  };

  // If user is logged in and tries to go to profile, show dashboard
  if (user && currentView === 'landing') {
    // Check if user clicked profile button - we'll handle this in LandingPage
  }

  if (currentView === 'dashboard' && user) {
    return <Dashboard onBackToMarketplace={() => setCurrentView('marketplace')} />;
  }

  if (currentView === 'marketplace' && user) {
    return (
      <div className="marketplace-wrapper">
        <div className="marketplace-header-nav">
          <button className="back-to-landing-btn" onClick={handleBackToLanding}>
            ← Back to Home
          </button>
          <button className="go-to-dashboard-btn" onClick={handleGoToDashboard}>
            My Dashboard
          </button>
        </div>
        <DomainMarketplace 
          onPurchaseSuccess={handlePurchaseSuccess}
          selectedDomain={selectedDomainForPurchase}
        />
      </div>
    );
  }

  return (
    <div className="App">
      <LandingPage 
        onPurchaseAttempt={handlePurchaseAttempt}
        onGoToDashboard={handleGoToDashboard}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
