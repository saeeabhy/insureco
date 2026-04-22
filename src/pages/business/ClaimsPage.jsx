import React, { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Grid,
  Column,
  Button,
  Heading,
  Breadcrumb,
  BreadcrumbItem,
  Dropdown,
  RadioButtonGroup,
  RadioButton,
  Tag,
  InlineNotification,
} from '@carbon/react';
import { DocumentAdd, Document } from '@carbon/icons-react';
import { mockBusinessClaims } from '../../data/businessMockData';
import ClaimCard from '../../components/business/ClaimCard';
import './ClaimsPage.scss';

/**
 * ClaimsPage - Display all business claims with filtering and sorting
 * Users can:
 * - View recent claims with status badges
 * - Filter by status, claim type, asset type
 * - Sort by date, amount
 * - File a new claim
 * - View claim details
 */
export default function ClaimsPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [filters, setFilters] = useState({
    status: '',
    assetType: '',
    claimType: '',
  });

  const [sortBy, setSortBy] = useState('filedDate');

  // Notification from filing a new claim
  const [notification, setNotification] = useState(location.state?.notification || null);

  // Get unique values for filter options
  const uniqueStatuses = [...new Set(mockBusinessClaims.map(c => c.status))];
  const uniqueClaimTypes = [...new Set(mockBusinessClaims.map(c => c.claimType))];
  const uniqueAssetTypes = ['property', 'vehicle'];

  // Filter and sort claims
  const filteredClaims = useMemo(() => {
    let results = [...mockBusinessClaims];

    if (filters.status) {
      results = results.filter(c => c.status === filters.status);
    }
    if (filters.assetType) {
      results = results.filter(c => c.assetType === filters.assetType);
    }
    if (filters.claimType) {
      results = results.filter(c => c.claimType === filters.claimType);
    }

    // Sort
    results.sort((a, b) => {
      switch (sortBy) {
        case 'filedDate':
          return new Date(b.filedDate) - new Date(a.filedDate);
        case 'claimAmount':
          return b.claimAmount - a.claimAmount;
        case 'status':
          return a.status.localeCompare(b.status);
        default:
          return 0;
      }
    });

    return results;
  }, [filters, sortBy]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value === 'all' ? '' : value,
    }));
  };

  const handleFileNewClaim = () => {
    navigate('/business/file-claim');
  };

  // Status badge styling
  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'Paid':
        return 'green';
      case 'Approved':
        return 'blue';
      case 'In Review':
        return 'blue';
      case 'Denied':
        return 'red';
      default:
        return 'gray';
    }
  };

  return (
    <Grid fullWidth className="claims-page">
      {/* Success Notification */}
      {notification && (
        <Column lg={16} md={8} sm={4} className="notification-section">
          <InlineNotification
            kind={notification.kind}
            title={notification.title}
            subtitle={notification.subtitle}
            onCloseButtonClick={() => setNotification(null)}
          />
        </Column>
      )}

      {/* Breadcrumb Navigation */}
      <Column lg={16} md={8} sm={4} className="breadcrumb-section">
        <Breadcrumb noTrailingSlash>
          <BreadcrumbItem href="/business/dashboard">Business Dashboard</BreadcrumbItem>
          <BreadcrumbItem isCurrentPage>Claims</BreadcrumbItem>
        </Breadcrumb>
      </Column>

      {/* Header */}
      <Column lg={16} md={8} sm={4} className="page-header">
        <div className="header-content">
          <Document size={32} className="page-icon" />
          <div className="header-text">
            <Heading className="page-title">Insurance Claims</Heading>
            <p className="page-subtitle">View and manage your business insurance claims</p>
          </div>
        </div>
        <Button
          kind="primary"
          renderIcon={DocumentAdd}
          onClick={handleFileNewClaim}
          size="lg"
        >
          File a New Claim
        </Button>
      </Column>

      {/* Stats Section */}
      <Column lg={16} md={8} sm={4} className="stats-section">
        <div className="stat-box">
          <div className="stat-number">{mockBusinessClaims.length}</div>
          <div className="stat-label">Total Claims</div>
        </div>
        <div className="stat-box">
          <div className="stat-number">
            {mockBusinessClaims.filter(c => c.status === 'In Review' || c.status === 'Approved').length}
          </div>
          <div className="stat-label">Open Claims</div>
        </div>
        <div className="stat-box">
          <div className="stat-number">
            ${mockBusinessClaims.reduce((sum, c) => sum + (c.approvedAmount || 0), 0).toLocaleString()}
          </div>
          <div className="stat-label">Total Approved</div>
        </div>
      </Column>

      {/* Filters Section */}
      <Column lg={16} md={8} sm={4} className="filters-section">
        <Heading className="section-heading">Filters</Heading>
        
        <div className="filter-group">
          <Dropdown
            id="status-filter"
            titleText="Filter by Status"
            label="All Statuses"
            items={[
              { id: 'all', text: 'All Statuses' },
              ...uniqueStatuses.map(status => ({ id: status, text: status })),
            ]}
            itemToString={(item) => item?.text || ''}
            selectedItem={{ id: filters.status || 'all', text: filters.status || 'All Statuses' }}
            onChange={({ selectedItem }) => handleFilterChange('status', selectedItem?.id)}
          />

          <Dropdown
            id="assettype-filter"
            titleText="Filter by Asset Type"
            label="All Asset Types"
            items={[
              { id: 'all', text: 'All Asset Types' },
              { id: 'property', text: 'Property' },
              { id: 'vehicle', text: 'Vehicle' },
            ]}
            itemToString={(item) => item?.text || ''}
            selectedItem={{
              id: filters.assetType || 'all',
              text: filters.assetType === 'property' ? 'Property' : filters.assetType === 'vehicle' ? 'Vehicle' : 'All Asset Types',
            }}
            onChange={({ selectedItem }) => handleFilterChange('assetType', selectedItem?.id)}
          />

          <Dropdown
            id="claimtype-filter"
            titleText="Filter by Claim Type"
            label="All Claim Types"
            items={[
              { id: 'all', text: 'All Claim Types' },
              ...uniqueClaimTypes.map(type => ({ id: type, text: type })),
            ]}
            itemToString={(item) => item?.text || ''}
            selectedItem={{ id: filters.claimType || 'all', text: filters.claimType || 'All Claim Types' }}
            onChange={({ selectedItem }) => handleFilterChange('claimType', selectedItem?.id)}
          />

          <Dropdown
            id="sort-filter"
            titleText="Sort By"
            label="Recently Filed"
            items={[
              { id: 'filedDate', text: 'Recently Filed' },
              { id: 'claimAmount', text: 'Claim Amount (High to Low)' },
              { id: 'status', text: 'Status' },
            ]}
            itemToString={(item) => item?.text || ''}
            selectedItem={{ id: sortBy, text: sortBy === 'filedDate' ? 'Recently Filed' : sortBy === 'claimAmount' ? 'Claim Amount (High to Low)' : 'Status' }}
            onChange={({ selectedItem }) => setSortBy(selectedItem?.id)}
          />
        </div>

        {/* Active Filters Display */}
        {(filters.status || filters.assetType || filters.claimType) && (
          <div className="active-filters">
            {filters.status && (
              <Tag
                type="blue"
                title="Clear this filter"
                onClose={() => handleFilterChange('status', 'all')}
              >
                Status: {filters.status}
              </Tag>
            )}
            {filters.assetType && (
              <Tag
                type="blue"
                title="Clear this filter"
                onClose={() => handleFilterChange('assetType', 'all')}
              >
                Asset: {filters.assetType === 'property' ? 'Property' : 'Vehicle'}
              </Tag>
            )}
            {filters.claimType && (
              <Tag
                type="blue"
                title="Clear this filter"
                onClose={() => handleFilterChange('claimType', 'all')}
              >
                Type: {filters.claimType}
              </Tag>
            )}
          </div>
        )}
      </Column>

      {/* Claims List Section */}
      <Column lg={16} md={8} sm={4} className="claims-section">
        <Heading className="section-heading">
          {filteredClaims.length === 0
            ? 'No claims found'
            : `${filteredClaims.length} ${filteredClaims.length === 1 ? 'Claim' : 'Claims'}`}
        </Heading>

        {filteredClaims.length === 0 && (
          <InlineNotification
            kind="info"
            title="No claims match your filters"
            subtitle="Try adjusting your filter criteria or file a new claim"
            hideCloseButton
          />
        )}

        <div className="claims-list">
          {filteredClaims.map(claim => (
            <ClaimCard
              key={claim.id}
              claim={claim}
              statusColor={getStatusBadgeColor(claim.status)}
            />
          ))}
        </div>
      </Column>
    </Grid>
  );
}
