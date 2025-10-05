import React, { useState } from 'react';
import { availableDomains, purchaseDomain } from '../services/domainService';
import { useAuth } from '../contexts/AuthContext';
import PaymentProcessor from './PaymentProcessor';
import './DomainMarketplace.css';

const DomainMarketplace = ({ onPurchaseSuccess }) => {
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [purchaseError, setPurchaseError] = useState('');
  const { user } = useAuth();

  const handlePurchaseClick = (domain) => {
    setSelectedDomain(domain);
    setShowPayment(true);
    setPurchaseError('');
  };

  const handlePaymentSuccess = async () => {
    try {
      const result = await purchaseDomain(user.uid, selectedDomain, user.displayName);
      setShowPayment(false);
      setSelectedDomain(null);
      onPurchaseSuccess?.(result);
    } catch (error) {
      setPurchaseError('Failed to complete domain registration. Please try again.');
      console.error('Purchase error:', error);
      setShowPayment(false);
    }
  };

  const handlePaymentCancel = () => {
    setShowPayment(false);
    setSelectedDomain(null);
    setPurchaseError('');
  };

  return (
    <div className="marketplace-container">
      <div className="marketplace-header">
        <h2>Domain Marketplace</h2>
        <p>Choose from our premium selection of cybersecurity domains</p>
      </div>

      {purchaseError && (
        <div className="error-banner">{purchaseError}</div>
      )}

      <div className="domains-grid">
        {availableDomains.map((domain) => (
          <div key={domain.id} className="domain-card">
            <div className="domain-header">
              <h3 className="domain-name">{domain.name}</h3>
              <div className="domain-price">₹{domain.price}/year</div>
            </div>
            
            <p className="domain-description">{domain.description}</p>
            
            <div className="domain-features">
              <h4>Included Features:</h4>
              <ul>
                {domain.features.map((feature, index) => (
                  <li key={index}>{feature}</li>
                ))}
              </ul>
            </div>
            
            <button
              className="purchase-btn"
              onClick={() => handlePurchaseClick(domain)}
            >
              Select Domain
            </button>
          </div>
        ))}
      </div>

      {showPayment && selectedDomain && (
        <PaymentProcessor 
          domain={selectedDomain}
          onSuccess={handlePaymentSuccess}
          onCancel={handlePaymentCancel}
        />
      )}

      {selectedDomain && !showPayment && (
        <div className="purchase-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Confirm Purchase</h3>
              <button
                className="close-btn"
                onClick={() => setSelectedDomain(null)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="purchase-details">
                <div className="detail-row">
                  <span>Domain:</span>
                  <span className="domain-highlight">{selectedDomain.name}</span>
                </div>
                <div className="detail-row">
                  <span>Price:</span>
                  <span>₹{selectedDomain.price}/year</span>
                </div>
                <div className="detail-row">
                  <span>Owner:</span>
                  <span>{user.displayName}</span>
                </div>
                <div className="detail-row">
                  <span>Registration Period:</span>
                  <span>1 Year</span>
                </div>
              </div>
              
              <div className="features-included">
                <h4>What's Included:</h4>
                <div className="features-list">
                  {selectedDomain.features.map((feature, index) => (
                    <div key={index} className="feature-item">
                      <span className="checkmark">✓</span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button
                className="cancel-btn"
                onClick={() => setSelectedDomain(null)}
              >
                Cancel
              </button>
              <button
                className="confirm-purchase-btn"
                onClick={() => handlePurchaseClick(selectedDomain)}
              >
                Purchase for ₹{selectedDomain.price}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DomainMarketplace;