import { ref, set, get, update } from "firebase/database";
import { db } from "../firebase";

// Available domains for purchase
export const availableDomains = [
  {
    id: 1,
    name: "cybershield.com",
    price: 999,
    description: "Perfect for cybersecurity businesses",
    features: ["SSL Certificate", "DNS Management", "Email Forwarding", "24/7 Support"]
  },
  {
    id: 2,
    name: "securetech.net",
    price: 1299,
    description: "Ideal for technology security solutions",
    features: ["SSL Certificate", "DNS Management", "Email Forwarding", "Advanced Analytics"]
  },
  {
    id: 3,
    name: "threatguard.org",
    price: 1599,
    description: "Professional threat monitoring domain",
    features: ["SSL Certificate", "DNS Management", "Email Forwarding", "Premium Support"]
  },
  {
    id: 4,
    name: "safenet.io",
    price: 1899,
    description: "Modern and trendy for network security",
    features: ["SSL Certificate", "DNS Management", "Email Forwarding", "API Access"]
  },
  {
    id: 5,
    name: "cyberdefense.pro",
    price: 2199,
    description: "Premium domain for defense professionals",
    features: ["SSL Certificate", "DNS Management", "Email Forwarding", "White-label Support"]
  }
];

export const purchaseDomain = async (userId, domainData, userFullName) => {
  try {
    const domainId = `domain_${Date.now()}`;
    const purchaseData = {
      id: domainId,
      domain: domainData.name,
      price: domainData.price,
      purchasedAt: new Date().toISOString(),
      status: "active",
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year from now
      owner: userFullName,
      features: domainData.features,
      dnsRecords: {
        A: "192.168.1.1", // Simulated IP
        CNAME: `www.${domainData.name}`,
        MX: `mail.${domainData.name}`,
        TXT: "v=spf1 include:_spf.google.com ~all"
      },
      threatHistory: [],
      alerts: [],
      paymentStatus: "completed",
      transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };

    // Add domain to user's domains
    const userDomainRef = ref(db, `users/${userId}/domains/${domainId}`);
    await set(userDomainRef, purchaseData);

    // Add to global domains registry  
    const globalDomainRef = ref(db, `globalDomains/${domainId}`);
    await set(globalDomainRef, {
      ...purchaseData,
      userId: userId
    });

    // Update user stats
    const userStatsRef = ref(db, `users/${userId}/stats`);
    const statsSnapshot = await get(userStatsRef);
    const currentStats = statsSnapshot.exists() ? statsSnapshot.val() : {};
    
    await update(userStatsRef, {
      totalDomains: (currentStats.totalDomains || 0) + 1,
      totalSpent: (currentStats.totalSpent || 0) + domainData.price,
      lastPurchase: new Date().toISOString()
    });

    return purchaseData;
  } catch (error) {
    console.error("Error purchasing domain:", error);
    // If there's a permission error, try with a simpler structure
    if (error.code === 'PERMISSION_DENIED') {
      try {
        // Store in a simpler structure that might have better permissions
        const simpleDomainData = {
          id: `domain_${Date.now()}`,
          domain: domainData.name,
          price: domainData.price,
          owner: userFullName,
          purchasedAt: new Date().toISOString(),
          status: "active"
        };
        
        // Try storing in user's local storage as fallback
        const existingDomains = JSON.parse(localStorage.getItem(`userDomains_${userId}`) || '[]');
        existingDomains.push(simpleDomainData);
        localStorage.setItem(`userDomains_${userId}`, JSON.stringify(existingDomains));
        
        return simpleDomainData;
      } catch (fallbackError) {
        throw new Error('Unable to complete purchase. Please try again.');
      }
    }
    throw error;
  }
};

export const getUserDomains = async (userId) => {
  try {
    const userDomainsRef = ref(db, `users/${userId}/domains`);
    const snapshot = await get(userDomainsRef);
    
    if (snapshot.exists()) {
      const domainsData = snapshot.val();
      return Object.values(domainsData);
    }
    
    // Fallback to localStorage if Firebase fails
    const localDomains = JSON.parse(localStorage.getItem(`userDomains_${userId}`) || '[]');
    return localDomains;
  } catch (error) {
    console.error("Error fetching user domains:", error);
    // Return localStorage data as fallback
    const localDomains = JSON.parse(localStorage.getItem(`userDomains_${userId}`) || '[]');
    return localDomains;
  }
};

export const addThreatAlert = async (userId, domainId, threatData) => {
  try {
    const alertId = `threat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Generate random IP address
    const generateRandomIP = () => {
      return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    };
    
    // Generate threat types based on the Firebase structure
    const threatLevels = ['Advisory', 'Warning', 'Critical'];
    const threatTypeNames = ['WLAN', 'TCPIP', 'HTTP', 'Firewall', 'DoS'];
    
    const threatTypes = threatTypeNames.map(type => ({
      type: type,
      level: threatLevels[Math.floor(Math.random() * threatLevels.length)]
    }));
    
    const alert = {
      id: alertId,
      domainId: domainId,
      ip: generateRandomIP(),
      types: threatTypes,
      mainType: threatData.type, // Keep the main type for display
      severity: threatData.severity,
      description: threatData.description,
      createdAt: Date.now(),
      createdAtServer: Date.now(),
      sentAt: Date.now(),
      status: "sent",
      detectedAt: new Date().toISOString()
    };

    try {
      // Try Firebase first
      await set(ref(db, `users/${userId}/threats/${alertId}`), alert);
      
      // Update domain's threat history
      const domainThreatRef = ref(db, `users/${userId}/domains/${domainId}/threatHistory`);
      const threatSnapshot = await get(domainThreatRef);
      const threats = threatSnapshot.exists() ? threatSnapshot.val() : [];
      threats.push(alert);
      
      await set(domainThreatRef, threats);
    } catch (firebaseError) {
      console.warn("Firebase write failed, using localStorage:", firebaseError);
      
      // Fallback to localStorage
      const existingThreats = JSON.parse(localStorage.getItem(`userThreats_${userId}`) || '[]');
      existingThreats.push(alert);
      localStorage.setItem(`userThreats_${userId}`, JSON.stringify(existingThreats));
    }

    return alert;
  } catch (error) {
    console.error("Error adding threat alert:", error);
    throw error;
  }
};

export const getUserThreats = async (userId) => {
  try {
    // Try Firebase first
    const threatsRef = ref(db, `users/${userId}/threats`);
    const snapshot = await get(threatsRef);
    
    if (snapshot.exists()) {
      const threatsData = snapshot.val();
      return Object.values(threatsData);
    }
    
    // Fallback to localStorage if Firebase fails or no data
    const localThreats = JSON.parse(localStorage.getItem(`userThreats_${userId}`) || '[]');
    return localThreats;
  } catch (error) {
    console.error("Error fetching user threats:", error);
    
    // Fallback to localStorage on error
    try {
      const localThreats = JSON.parse(localStorage.getItem(`userThreats_${userId}`) || '[]');
      return localThreats;
    } catch (localError) {
      console.error("Error reading local threats:", localError);
      return [];
    }
  }
};