import React, { useState, useEffect } from 'react';
import { getUserDomains, getUserThreats } from '../services/domainService';
import { simulateRandomThreat } from '../services/threatSimulator';
import { signOutUser } from '../services/authService';
import { useAuth } from '../contexts/AuthContext';
import './Dashboard.css';

const Dashboard = ({ onBackToMarketplace }) => {
  const [activeTab, setActiveTab] = useState('domains');
  const [domains, setDomains] = useState([]);
  const [threats, setThreats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [threatAlert, setThreatAlert] = useState(null);
  const { user } = useAuth();

  const loadUserData = async () => {
    try {
      setLoading(true);
      console.log('Loading user data for:', user.uid);
      const [userDomains, userThreats] = await Promise.all([
        getUserDomains(user.uid),
        getUserThreats(user.uid)
      ]);
      
      console.log('Loaded domains:', userDomains);
      console.log('Loaded threats:', userThreats);
      
      setDomains(userDomains);
      setThreats(userThreats);
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const simulateThreat = async (domainId) => {
    try {
      console.log('Simulating threat for domain:', domainId);
      const newThreat = await simulateRandomThreat(user.uid, domainId);
      console.log('New threat created:', newThreat);
      
      setThreats(prev => {
        const updated = [newThreat, ...prev];
        console.log('Updated threats state:', updated);
        return updated;
      });
      
      // Show threat alert notification
      const domainName = domains.find(d => d.id === domainId)?.domain || 'Unknown Domain';
      setThreatAlert({
        message: `Threat Detected on ${domainName}`,
        type: newThreat.type,
        severity: newThreat.severity,
        timestamp: new Date().toLocaleString()
      });
      
      // Auto-hide alert after 5 seconds
      setTimeout(() => {
        setThreatAlert(null);
      }, 5000);
      
      // Force reload user data to update stats
      console.log('Reloading user data...');
      await loadUserData();
      
    } catch (error) {
      console.error('Error simulating threat:', error);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return '#dc3545';
      case 'high': return '#fd7e14';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getThreatLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'critical': return '#dc3545';
      case 'warning': return '#ffc107';
      case 'advisory': return '#17a2b8';
      default: return '#6c757d';
    }
  };

  const getStatusBadge = (status) => {
    const statusClass = status === 'active' ? 'status-active' : 'status-inactive';
    return <span className={`status-badge ${statusClass}`}>{status}</span>;
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Threat Alert Notification */}
      {threatAlert && (
        <div className="threat-alert-notification">
          <div className="alert-content">
            <div className="alert-icon">🚨</div>
            <div className="alert-details">
              <div className="alert-title">{threatAlert.message}</div>
              <div className="alert-info">
                <span className="alert-type">{threatAlert.type}</span>
                <span 
                  className="alert-severity"
                  style={{ backgroundColor: getSeverityColor(threatAlert.severity) }}
                >
                  {threatAlert.severity}
                </span>
              </div>
              <div className="alert-time">{threatAlert.timestamp}</div>
            </div>
            <button 
              className="alert-close"
              onClick={() => setThreatAlert(null)}
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="dashboard-header">
        <div className="header-content">
          <div className="user-info">
            <div className="profile-icon">
              <svg width="50" height="50" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="11" fill="#667eea" stroke="#fff" strokeWidth="2"/>
                <circle cx="12" cy="8" r="3" fill="#fff"/>
                <path d="M6.5 18.5c0-3.5 2.5-6.5 5.5-6.5s5.5 3 5.5 6.5" fill="#fff"/>
              </svg>
            </div>
            <div>
              <h1>Welcome, {user.displayName}</h1>
              <p>{user.email}</p>
            </div>
          </div>
          <div className="header-actions">
            <button
              className="marketplace-btn"
              onClick={onBackToMarketplace}
            >
              Browse Domains
            </button>
            <button className="signout-btn" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-number">{domains.length}</div>
          <div className="stat-label">Active Domains</div>
        </div>
        {/* <div className="stat-card">
          <div className="stat-number">{threats.length}</div>
          <div className="stat-label">Total Threats</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{threats.filter(t => t.status !== 'sent' && t.status !== 'resolved').length}</div>
          <div className="stat-label">Active Alerts</div>
        </div> */}
        <div className="stat-card">
          <div className="stat-number">{domains.filter(d => d.status === 'active').length}</div>
          <div className="stat-label">Protected Domains</div>
        </div>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === 'domains' ? 'active' : ''}`}
          onClick={() => setActiveTab('domains')}
        >
          My Domains
        </button>
        {/* <button
          className={`tab-btn ${activeTab === 'threats' ? 'active' : ''}`}
          onClick={() => setActiveTab('threats')}
        >
          Threat History
        </button>
        <button
          className={`tab-btn ${activeTab === 'alerts' ? 'active' : ''}`}
          onClick={() => setActiveTab('alerts')}
        >
          Active Alerts
        </button> */}
      </div>

      <div className="dashboard-content">
        {activeTab === 'domains' && (
          <div className="domains-section">
            {domains.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🌐</div>
                <h3>No domains registered yet</h3>
                <p>Start by purchasing your first domain to secure your online presence</p>
                <button
                  className="primary-btn"
                  onClick={onBackToMarketplace}
                >
                  Browse Available Domains
                </button>
              </div>
            ) : (
              <div className="domains-grid">
                {domains.map((domain) => (
                  <div key={domain.id} className="domain-item">
                    <div className="domain-item-header">
                      <h3>{domain.domain}</h3>
                      {getStatusBadge(domain.status)}
                    </div>
                    
                    <div className="domain-details">
                      <div className="detail-row">
                        <span>Owner:</span>
                        <span>{domain.owner}</span>
                      </div>
                      <div className="detail-row">
                        <span>Purchased:</span>
                        <span>{new Date(domain.purchasedAt).toLocaleDateString()}</span>
                      </div>
                      <div className="detail-row">
                        <span>Expires:</span>
                        <span>{new Date(domain.expiryDate).toLocaleDateString()}</span>
                      </div>
                      <div className="detail-row">
                        <span>Price:</span>
                        <span>₹{domain.price}/year</span>
                      </div>
                    </div>

                    <div className="dns-info">
                      <h4>DNS Records</h4>
                      <div className="dns-records">
                        <div><strong>A:</strong> {domain.dnsRecords?.A}</div>
                        <div><strong>CNAME:</strong> {domain.dnsRecords?.CNAME}</div>
                        <div><strong>MX:</strong> {domain.dnsRecords?.MX}</div>
                      </div>
                    </div>

                    <div className="domain-actions">
                      <button
                        className="simulate-btn"
                        onClick={() => simulateThreat(domain.id)}
                      >
                        🚨 Detect New Threat
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'threats' && (
          <div className="threats-section">
            {threats.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🛡️</div>
                <h3>No threats detected</h3>
                <p>Your domains are secure. We'll notify you if any threats are detected.</p>
              </div>
            ) : (
              <div className="threats-list">
                {threats.map((threat) => (
                  <div key={threat.id} className="threat-item">
                    <div className="threat-header">
                      <div className="threat-badge">
                        <span className="threat-indicator">🚨</span>
                        <span className="threat-text">THREAT DETECTED</span>
                      </div>
                      <div
                        className="threat-severity"
                        style={{ backgroundColor: getSeverityColor(threat.severity) }}
                      >
                        {threat.severity}
                      </div>
                    </div>
                    
                    <div className="threat-main-info">
                      <div className="threat-type-name">{threat.mainType || threat.type}</div>
                      <div className="threat-ip">
                        <strong>Source IP:</strong> {threat.ip || 'Unknown'}
                      </div>
                    </div>
                    
                    <div className="threat-description">{threat.description}</div>
                    
                    {threat.types && threat.types.length > 0 && (
                      <div className="threat-types-detail">
                        <h4>Attack Vector Details:</h4>
                        <div className="threat-types-grid">
                          {threat.types.map((typeInfo, index) => (
                            <div key={index} className="threat-type-item">
                              <span className="threat-type-label">{typeInfo.type}</span>
                              <span 
                                className="threat-level-badge"
                                style={{ backgroundColor: getThreatLevelColor(typeInfo.level) }}
                              >
                                {typeInfo.level}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="threat-meta">
                      <span>Detected: {threat.detectedAt ? new Date(threat.detectedAt).toLocaleString() : new Date(threat.createdAt).toLocaleString()}</span>
                      <span className={`threat-status-badge ${threat.status === 'sent' ? 'resolved' : 'unresolved'}`}>
                        {threat.status === 'sent' ? 'Alert Sent' : threat.status === 'unresolved' ? 'Active' : 'Resolved'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'alerts' && (
          <div className="alerts-section">
            {threats.filter(t => t.status !== 'sent' && t.status !== 'resolved').length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✅</div>
                <h3>No active alerts</h3>
                <p>All threats have been resolved. Your domains are currently secure.</p>
              </div>
            ) : (
              <div className="alerts-list">
                {threats
                  .filter(t => t.status !== 'sent' && t.status !== 'resolved')
                  .map((alert) => (
                    <div key={alert.id} className="alert-item">
                      <div className="alert-header">
                        <div className="alert-badge">
                          <span className="alert-indicator">🚨</span>
                          <span className="alert-text">THREAT DETECTED</span>
                        </div>
                        <div
                          className="alert-severity"
                          style={{ backgroundColor: getSeverityColor(alert.severity) }}
                        >
                          {alert.severity}
                        </div>
                      </div>
                      
                      <div className="alert-main-info">
                        <div className="alert-type-name">{alert.mainType || alert.type}</div>
                        <div className="alert-ip">
                          <strong>Source IP:</strong> {alert.ip || 'Unknown'}
                        </div>
                      </div>
                      
                      <div className="alert-description">{alert.description}</div>
                      
                      {alert.types && alert.types.length > 0 && (
                        <div className="alert-types-detail">
                          <h4>Attack Vector Details:</h4>
                          <div className="alert-types-grid">
                            {alert.types.map((typeInfo, index) => (
                              <div key={index} className="alert-type-item">
                                <span className="alert-type-label">{typeInfo.type}</span>
                                <span 
                                  className="alert-level-badge"
                                  style={{ backgroundColor: getThreatLevelColor(typeInfo.level) }}
                                >
                                  {typeInfo.level}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="alert-meta">
                        <span>Detected: {alert.detectedAt ? new Date(alert.detectedAt).toLocaleString() : new Date(alert.createdAt).toLocaleString()}</span>
                        <span className="alert-status-badge unresolved">Requires Attention</span>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;