import React, { useState, useEffect } from 'react';
import './PaymentProcessor.css';

const PaymentProcessor = ({ domain, onSuccess, onCancel }) => {
  const [paymentState, setPaymentState] = useState('initializing'); // initializing, processing, completed
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (paymentState === 'initializing') {
      // Start processing after a brief moment
      const timer = setTimeout(() => {
        setPaymentState('processing');
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [paymentState]);

  useEffect(() => {
    if (paymentState === 'processing') {
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setPaymentState('completed');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => clearInterval(timer);
    }
  }, [paymentState]);

  const handleCompletePayment = () => {
    onSuccess();
  };

  return (
    <div className="payment-overlay">
      <div className="payment-modal">
        <div className="payment-content">
          {paymentState === 'initializing' && (
            <>
              <div className="payment-icon initializing">
                <div className="payment-spinner"></div>
              </div>
              <h3>Initializing Payment</h3>
              <p>Setting up secure payment gateway...</p>
              <div className="domain-info">
                <span className="domain-name">{domain.name}</span>
                <span className="domain-price">₹{domain.price}/year</span>
              </div>
            </>
          )}

          {paymentState === 'processing' && (
            <>
              <div className="payment-icon processing">
                <div className="payment-spinner"></div>
              </div>
              <h3>Processing Payment</h3>
              <p>Please wait while we process your payment...</p>
              <div className="countdown-display">
                <span className="countdown-number">{countdown}</span>
                <span className="countdown-text">seconds remaining</span>
              </div>
              <div className="domain-info">
                <span className="domain-name">{domain.name}</span>
                <span className="domain-price">₹{domain.price}/year</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${((5 - countdown) / 5) * 100}%` }}
                ></div>
              </div>
            </>
          )}

          {paymentState === 'completed' && (
            <>
              <div className="payment-icon completed">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="11" fill="#28a745" stroke="#fff" strokeWidth="2"/>
                  <path d="M8 12l3 3 5-5" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h3>Payment Completed!</h3>
              <p>Your domain has been successfully registered</p>
              <div className="domain-info success">
                <span className="domain-name">{domain.name}</span>
                <span className="status-badge">Domain Purchased</span>
              </div>
              <div className="success-details">
                <div className="detail-row">
                  <span>Transaction ID:</span>
                  <span>TXN_{Date.now()}</span>
                </div>
                <div className="detail-row">
                  <span>Registration Period:</span>
                  <span>1 Year</span>
                </div>
                <div className="detail-row">
                  <span>Amount Paid:</span>
                  <span>₹{domain.price}</span>
                </div>
              </div>
              <button className="complete-btn" onClick={handleCompletePayment}>
                Continue to Dashboard
              </button>
            </>
          )}
        </div>

        {paymentState !== 'completed' && (
          <button className="cancel-payment-btn" onClick={onCancel}>
            Cancel Payment
          </button>
        )}
      </div>
    </div>
  );
};

export default PaymentProcessor;