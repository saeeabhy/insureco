import React, { useState } from 'react';
import { Tile, Tag, Button, Modal } from '@carbon/react';
import { ChevronRight, DocumentView } from '@carbon/icons-react';
import { getAssetById } from '../../data/businessMockData';
import '../business/ClaimCard.scss';

/**
 * ClaimCard - Display a single claim in a card format
 * Shows claim summary with expandable details and status badge
 */
export default function ClaimCard({ claim, statusColor = 'gray' }) {
  const [showDetails, setShowDetails] = useState(false);
  const asset = getAssetById(claim.assetId);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <>
      <Tile className="claim-card" onClick={() => setShowDetails(true)}>
        <div className="claim-header">
          <div className="claim-id-section">
            <div className="claim-id">{claim.id}</div>
            <Tag type={statusColor} className="status-tag">
              {claim.status}
            </Tag>
          </div>
          <ChevronRight size={20} className="expand-icon" />
        </div>

        <div className="claim-details-grid">
          <div className="claim-detail">
            <label className="detail-label">Claim Type</label>
            <p className="detail-value">{claim.claimType}</p>
          </div>

          <div className="claim-detail">
            <label className="detail-label">Asset</label>
            <p className="detail-value">{claim.assetName}</p>
            <p className="detail-subtext">{claim.assetType === 'property' ? 'Property' : 'Vehicle'}</p>
          </div>

          <div className="claim-detail">
            <label className="detail-label">Claim Amount</label>
            <p className="detail-value">{formatCurrency(claim.claimAmount)}</p>
          </div>

          <div className="claim-detail">
            <label className="detail-label">Filed Date</label>
            <p className="detail-value">{formatDate(claim.filedDate)}</p>
          </div>

          <div className="claim-detail">
            <label className="detail-label">Incident Date</label>
            <p className="detail-value">{formatDate(claim.incidentDate)}</p>
          </div>

          {claim.approvedAmount && (
            <div className="claim-detail">
              <label className="detail-label">Approved Amount</label>
              <p className="detail-value approved">{formatCurrency(claim.approvedAmount)}</p>
            </div>
          )}

          {claim.status === 'Paid' && claim.paidDate && (
            <div className="claim-detail">
              <label className="detail-label">Paid Date</label>
              <p className="detail-value">{formatDate(claim.paidDate)}</p>
            </div>
          )}

          {claim.estimatedResolutionDate && claim.status !== 'Paid' && (
            <div className="claim-detail">
              <label className="detail-label">Est. Resolution</label>
              <p className="detail-value">{formatDate(claim.estimatedResolutionDate)}</p>
            </div>
          )}
        </div>

        {claim.description && (
          <div className="claim-description">
            <p className="description-text">{claim.description}</p>
          </div>
        )}

        <div className="claim-footer">
          <Button
            kind="ghost"
            size="sm"
            renderIcon={DocumentView}
            iconDescription="View Details"
          >
            View Details
          </Button>
        </div>
      </Tile>

      {/* Details Modal */}
      <Modal
        open={showDetails}
        modalHeading={`Claim Details: ${claim.id}`}
        primaryButtonText="Close"
        onRequestClose={() => setShowDetails(false)}
        onRequestSubmit={() => setShowDetails(false)}
        className="claim-details-modal"
      >
        <div className="modal-content">
          <div className="modal-section">
            <h6 className="section-title">Claim Information</h6>
            <div className="detail-row">
              <label>Claim ID</label>
              <span>{claim.id}</span>
            </div>
            <div className="detail-row">
              <label>Status</label>
              <Tag type={statusColor}>{claim.status}</Tag>
            </div>
            <div className="detail-row">
              <label>Claim Type</label>
              <span>{claim.claimType}</span>
            </div>
            <div className="detail-row">
              <label>Adjuster</label>
              <span>{claim.adjuster}</span>
            </div>
          </div>

          <div className="modal-section">
            <h6 className="section-title">Asset Information</h6>
            <div className="detail-row">
              <label>Asset Name</label>
              <span>{claim.assetName}</span>
            </div>
            <div className="detail-row">
              <label>Asset Type</label>
              <span>{claim.assetType === 'property' ? 'Property' : 'Vehicle'}</span>
            </div>
            <div className="detail-row">
              <label>Asset ID</label>
              <span>{claim.assetId}</span>
            </div>
            {asset && (
              <div className="detail-row">
                <label>Address/Location</label>
                <span>{asset.address || 'N/A'}</span>
              </div>
            )}
          </div>

          <div className="modal-section">
            <h6 className="section-title">Dates</h6>
            <div className="detail-row">
              <label>Incident Date</label>
              <span>{formatDate(claim.incidentDate)}</span>
            </div>
            <div className="detail-row">
              <label>Filed Date</label>
              <span>{formatDate(claim.filedDate)}</span>
            </div>
            {claim.estimatedResolutionDate && (
              <div className="detail-row">
                <label>Est. Resolution Date</label>
                <span>{formatDate(claim.estimatedResolutionDate)}</span>
              </div>
            )}
            {claim.paidDate && (
              <div className="detail-row">
                <label>Paid Date</label>
                <span>{formatDate(claim.paidDate)}</span>
              </div>
            )}
          </div>

          <div className="modal-section">
            <h6 className="section-title">Financial Details</h6>
            <div className="detail-row">
              <label>Claim Amount</label>
              <span className="amount">{formatCurrency(claim.claimAmount)}</span>
            </div>
            {claim.approvedAmount !== null && (
              <div className="detail-row">
                <label>Approved Amount</label>
                <span className="amount approved">{formatCurrency(claim.approvedAmount)}</span>
              </div>
            )}
            <div className="detail-row">
              <label>Deductible</label>
              <span>{formatCurrency(claim.deductible)}</span>
            </div>
            {claim.approvedAmount && (
              <div className="detail-row">
                <label>Your Responsibility (Deductible)</label>
                <span>{formatCurrency(claim.deductible)}</span>
              </div>
            )}
          </div>

          <div className="modal-section">
            <h6 className="section-title">Description</h6>
            <p className="description-text">{claim.description}</p>
          </div>
        </div>
      </Modal>
    </>
  );
}
