import React, { createContext, useContext, useState, useCallback } from 'react';

/**
 * ClaimContext - Manages claims state globally
 * Allows filing new claims and retrieving claim history
 */
const ClaimContext = createContext();

/**
 * Sample claims data for initialization
 */
const initialClaims = [
  {
    id: 'CLM-2024-045',
    type: 'Auto - Minor Collision',
    date: '01/12/2024',
    status: 'In Review',
    amount: '$2,450',
    assetType: 'vehicle',
    assetId: 'VEH-001',
    description: 'Minor collision in parking lot',
    incidentDate: '2024-01-12',
    claimType: 'collision',
  },
  {
    id: 'CLM-2023-892',
    type: 'Home - Water Damage',
    date: '11/03/2023',
    status: 'Approved',
    amount: '$5,200',
    assetType: 'property',
    assetId: 'PROP-001',
    description: 'Roof leak during heavy rain',
    incidentDate: '2023-11-03',
    claimType: 'water-damage',
  },
  {
    id: 'CLM-2023-756',
    type: 'Auto - Windshield',
    date: '09/21/2023',
    status: 'Paid',
    amount: '$350',
    assetType: 'vehicle',
    assetId: 'VEH-002',
    description: 'Windshield damage from rock',
    incidentDate: '2023-09-21',
    claimType: 'windshield',
  },
];

/**
 * Format claim type to display label
 */
function formatClaimType(type) {
  const typeMap = {
    collision: 'Collision',
    theft: 'Theft',
    vandalism: 'Vandalism',
    fire: 'Fire',
    'water-damage': 'Water Damage',
    'weather-damage': 'Weather Damage',
    'equipment-breakdown': 'Equipment Breakdown',
    windshield: 'Windshield',
    other: 'Other',
  };
  return typeMap[type] || type;
}

/**
 * Generate claim ID
 */
function generateClaimId() {
  const timestamp = new Date().getTime();
  return `CLM-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000)}`;
}

/**
 * Generate formatted date string (MM/DD/YYYY)
 */
function formatDateString(date) {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const year = d.getFullYear();
  return `${month}/${day}/${year}`;
}

export function ClaimProvider({ children }) {
  const [claims, setClaims] = useState(initialClaims);

  /**
   * File a new claim
   * Returns the created claim
   */
  const fileClaim = useCallback((claimData) => {
    const newClaim = {
      id: generateClaimId(),
      type: `${claimData.assetType === 'property' ? 'Property' : 'Vehicle'} - ${formatClaimType(claimData.claimType)}`,
      date: formatDateString(new Date()),
      status: 'In Review',
      amount: claimData.estimatedDamage ? `$${claimData.estimatedDamage}` : '$0',
      assetType: claimData.assetType,
      assetId: claimData.assetId,
      description: claimData.description,
      incidentDate: claimData.incidentDate,
      claimType: claimData.claimType,
      incidentLocation: claimData.incidentLocation,
      policeReportFiled: claimData.policeReportFiled,
      policeReportNumber: claimData.policeReportNumber,
      witnessName: claimData.witnessName,
      witnessContact: claimData.witnessContact,
      filedDate: new Date(),
    };

    setClaims(prev => [newClaim, ...prev]);
    return newClaim;
  }, []);

  /**
   * Get all claims
   */
  const getAllClaims = useCallback(() => claims, [claims]);

  /**
   * Get recent claims (limit to N most recent)
   */
  const getRecentClaims = useCallback((limit = 10) => {
    return claims.slice(0, limit);
  }, [claims]);

  /**
   * Get claims for a specific asset
   */
  const getClaimsForAsset = useCallback((assetId) => {
    return claims.filter(claim => claim.assetId === assetId);
  }, [claims]);

  /**
   * Get claim by ID
   */
  const getClaimById = useCallback((id) => {
    return claims.find(claim => claim.id === id);
  }, [claims]);

  /**
   * Update claim status
   */
  const updateClaimStatus = useCallback((id, status) => {
    setClaims(prev =>
      prev.map(claim =>
        claim.id === id ? { ...claim, status } : claim
      )
    );
  }, []);

  const value = {
    claims,
    fileClaim,
    getAllClaims,
    getRecentClaims,
    getClaimsForAsset,
    getClaimById,
    updateClaimStatus,
  };

  return (
    <ClaimContext.Provider value={value}>
      {children}
    </ClaimContext.Provider>
  );
}

/**
 * Hook to use ClaimContext
 */
export function useClaims() {
  const context = useContext(ClaimContext);
  if (!context) {
    throw new Error('useClaims must be used within a ClaimProvider');
  }
  return context;
}
