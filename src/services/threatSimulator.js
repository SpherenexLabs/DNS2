import { addThreatAlert } from './domainService';

// Demo threats that can be simulated
export const demoThreats = [
  {
    type: 'DDoS Attack',
    severity: 'High',
    description: 'Large-scale distributed denial of service attack detected from 127 unique IP addresses across 23 countries. Traffic volume increased by 850% in the last 5 minutes.'
  },
  {
    type: 'Malware Detection',
    severity: 'Critical',
    description: 'Trojan.GenKD malware detected in incoming email attachments. The malware attempts to steal authentication credentials and financial information.'
  },
  {
    type: 'Phishing Campaign',
    severity: 'Medium',
    description: 'Sophisticated phishing emails detected targeting your domain users. The campaign mimics legitimate banking notifications to harvest login credentials.'
  },
  {
    type: 'Data Breach Attempt',
    severity: 'Critical',
    description: 'Unauthorized access attempt detected on database servers. Multiple failed login attempts followed by privilege escalation attempts.'
  },
  {
    type: 'SSL Certificate Expiry',
    severity: 'Low',
    description: 'SSL certificate for subdomain mail.yourdomain.com expires in 7 days. Renewal recommended to maintain secure communications.'
  },
  {
    type: 'Botnet Activity',
    severity: 'High',
    description: 'Suspicious botnet communication detected. Multiple compromised devices are attempting to establish command and control connections.'
  },
  {
    type: 'SQL Injection Attempt',
    severity: 'Medium',
    description: 'Multiple SQL injection attempts detected on web application forms. Attackers are probing for database vulnerabilities.'
  },
  {
    type: 'Ransomware Signature',
    severity: 'Critical',
    description: 'File encryption patterns consistent with WannaCry variant detected. Immediate isolation and backup restoration recommended.'
  },
  {
    type: 'DNS Poisoning',
    severity: 'High',
    description: 'DNS cache poisoning attempt detected. Malicious actors are trying to redirect your domain traffic to fraudulent servers.'
  },
  {
    type: 'Brute Force Attack',
    severity: 'Medium',
    description: 'Sustained brute force attack on SSH services detected. Over 10,000 login attempts in the past hour from various IP addresses.'
  }
];

export const simulateRandomThreat = async (userId, domainId) => {
  const randomThreat = demoThreats[Math.floor(Math.random() * demoThreats.length)];
  
  try {
    const threat = await addThreatAlert(userId, domainId, randomThreat);
    return threat;
  } catch (error) {
    console.error('Error simulating threat:', error);
    throw error;
  }
};

export const getRandomThreat = () => {
  return demoThreats[Math.floor(Math.random() * demoThreats.length)];
};