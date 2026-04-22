import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Grid,
  Column,
  Tile,
  Button,
  Heading,
  Breadcrumb,
  BreadcrumbItem,
  TextInput,
  TextArea,
  Dropdown,
  DatePicker,
  DatePickerInput,
  RadioButtonGroup,
  RadioButton,
  Form,
  InlineNotification,
} from '@carbon/react';
import { ArrowLeft, ArrowRight, Checkmark, DocumentAdd } from '@carbon/icons-react';
import StepBreadcrumb from '../../components/StepBreadcrumb';
import { mockProperties, mockVehicles, addNewClaim, getAssetById } from '../../data/businessMockData';
import { formatVehicleName } from '../../utils/businessHelpers';
import './FileClaimPage.scss';

/**
 * FileClaimPage - Multi-step claim filing process
 * Step 1: Select Asset
 * Step 2: Claim Details (type + amount)
 * Step 3: Incident Information (date + description)
 * Step 4: Review & Submit
 */
export default function FileClaimPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    assetType: location.state?.assetType || '',
    assetId: location.state?.assetId || '',
    claimType: '',
    incidentDate: '',
    description: '',
    estimatedAmount: '',
  });

  const [errors, setErrors] = useState({});

  const CLAIM_TYPE_OPTIONS = [
    { id: 'water-damage', text: 'Water Damage' },
    { id: 'fire', text: 'Fire' },
    { id: 'theft', text: 'Theft' },
    { id: 'accident', text: 'Accident' },
    { id: 'collision', text: 'Collision' },
    { id: 'vandalism', text: 'Vandalism' },
    { id: 'weather-damage', text: 'Weather Damage' },
    { id: 'equipment-breakdown', text: 'Equipment Breakdown' },
    { id: 'windshield', text: 'Windshield' },
    { id: 'other', text: 'Other' },
  ];

  const steps = [
    { label: 'Select Asset', status: 'current' },
    { label: 'Claim Details', status: 'incomplete' },
    { label: 'Incident Info', status: 'incomplete' },
    { label: 'Review', status: 'incomplete' },
  ];

  // Update step status based on current step
  const getStepStatus = (index) => {
    if (index < currentStep) return 'complete';
    if (index === currentStep) return 'current';
    return 'incomplete';
  };

  const updatedSteps = steps.map((step, index) => ({
    ...step,
    status: getStepStatus(index),
  }));

  // Prepare asset options
  const propertyOptions = mockProperties.map(p => ({
    id: p.id,
    text: `${p.name} (${p.id})`,
  }));

  const vehicleOptions = mockVehicles.map(v => ({
    id: v.id,
    text: `${formatVehicleName(v)} - ${v.licensePlate} (${v.id})`,
  }));

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 0) {
      if (!formData.assetType) newErrors.assetType = 'Please select an asset type';
      if (!formData.assetId) newErrors.assetId = 'Please select an asset';
    } else if (step === 1) {
      if (!formData.claimType) newErrors.claimType = 'Please select a claim type';
      if (!formData.estimatedAmount || parseFloat(formData.estimatedAmount) <= 0) {
        newErrors.estimatedAmount = 'Please provide a valid claim amount greater than $0';
      }
    } else if (step === 2) {
      if (!formData.incidentDate) newErrors.incidentDate = 'Please provide incident date';
      if (!formData.description || formData.description.length < 10) {
        newErrors.description = 'Please provide a detailed description (at least 10 characters)';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const handleSubmit = () => {
    if (validateStep(2)) {
      try {
        // Create the claim using the mock data function
        const newClaim = addNewClaim({
          assetType: formData.assetType,
          assetId: formData.assetId,
          claimType: formData.claimType,
          incidentDate: formData.incidentDate,
          description: formData.description,
          estimatedAmount: formData.estimatedAmount,
        });

        // Get asset name for notification
        const asset = getAssetById(formData.assetId);
        const assetName = asset ? asset.name : 'your asset';

        // Navigate to dashboard with success notification
        navigate('/business/dashboard', {
          state: {
            notification: {
              kind: 'success',
              title: 'Claim filed successfully',
              subtitle: `Your ${formData.claimType} claim for ${assetName} has been submitted for review. Claim ID: ${newClaim.id}`,
            },
          },
        });
      } catch (error) {
        console.error('Error filing claim:', error);
        setErrors({ submit: 'Failed to submit claim. Please try again.' });
      }
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="step-content">
            <Heading className="step-title">Select Asset</Heading>
            <p className="step-description">Choose the property or vehicle for which you're filing a claim.</p>

            <Form>
              <RadioButtonGroup
                legendText="Asset Type"
                name="assetType"
                valueSelected={formData.assetType}
                onChange={(value) => {
                  handleInputChange('assetType', value);
                  handleInputChange('assetId', ''); // Reset asset selection
                }}
                invalid={!!errors.assetType}
                invalidText={errors.assetType}
              >
                <RadioButton labelText="Property" value="property" id="asset-property" />
                <RadioButton labelText="Vehicle" value="vehicle" id="asset-vehicle" />
              </RadioButtonGroup>

              {formData.assetType === 'property' && (
                <Dropdown
                  id="property-select"
                  titleText="Select Property"
                  label="Choose a property"
                  items={propertyOptions}
                  itemToString={(item) => item ? item.text : ''}
                  selectedItem={propertyOptions.find(p => p.id === formData.assetId)}
                  onChange={({ selectedItem }) => handleInputChange('assetId', selectedItem?.id || '')}
                  invalid={!!errors.assetId}
                  invalidText={errors.assetId}
                />
              )}

              {formData.assetType === 'vehicle' && (
                <Dropdown
                  id="vehicle-select"
                  titleText="Select Vehicle"
                  label="Choose a vehicle"
                  items={vehicleOptions}
                  itemToString={(item) => item ? item.text : ''}
                  selectedItem={vehicleOptions.find(v => v.id === formData.assetId)}
                  onChange={({ selectedItem }) => handleInputChange('assetId', selectedItem?.id || '')}
                  invalid={!!errors.assetId}
                  invalidText={errors.assetId}
                />
              )}
            </Form>
          </div>
        );

      case 1:
        return (
          <div className="step-content">
            <Heading className="step-title">Claim Details</Heading>
            <p className="step-description">Tell us about the type of incident and estimated damage amount.</p>

            <Form>
              <Dropdown
                id="claim-type"
                titleText="Incident Type"
                label="Select incident type"
                items={CLAIM_TYPE_OPTIONS}
                itemToString={(item) => item ? item.text : ''}
                selectedItem={CLAIM_TYPE_OPTIONS.find(c => c.id === formData.claimType)}
                onChange={({ selectedItem }) => handleInputChange('claimType', selectedItem?.id || '')}
                invalid={!!errors.claimType}
                invalidText={errors.claimType}
              />

              <TextInput
                id="estimated-amount"
                labelText="Estimated Claim Amount"
                placeholder="e.g., 5000"
                type="number"
                min="0"
                step="0.01"
                value={formData.estimatedAmount}
                onChange={(e) => handleInputChange('estimatedAmount', e.target.value)}
                invalid={!!errors.estimatedAmount}
                invalidText={errors.estimatedAmount}
                helperText="Please provide your estimate of the total damage or loss"
              />
            </Form>
          </div>
        );

      case 2:
        return (
          <div className="step-content">
            <Heading className="step-title">Incident Information</Heading>
            <p className="step-description">Provide details about when and what happened.</p>

            <Form>
              <DatePicker
                datePickerType="single"
                onChange={(dates) => handleInputChange('incidentDate', dates[0] || '')}
              >
                <DatePickerInput
                  id="incident-date"
                  labelText="Date of Incident"
                  placeholder="mm/dd/yyyy"
                  invalid={!!errors.incidentDate}
                  invalidText={errors.incidentDate}
                />
              </DatePicker>

              <TextArea
                id="description"
                labelText="Detailed Description"
                placeholder="Describe what happened in detail..."
                rows={6}
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                invalid={!!errors.description}
                invalidText={errors.description}
                helperText="Please provide as much detail as possible (minimum 10 characters)"
              />
            </Form>
          </div>
        );

      case 3: {
        const asset = getAssetById(formData.assetId);
        const claimTypeLabel = CLAIM_TYPE_OPTIONS.find(c => c.id === formData.claimType)?.text || 'N/A';
        const incidentDateFormatted = formData.incidentDate
          ? new Date(formData.incidentDate).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })
          : 'N/A';

        return (
          <div className="step-content">
            <Heading className="step-title">Review & Submit</Heading>
            <p className="step-description">Please review your claim information before submitting.</p>

            <div className="review-section">
              <div className="review-group">
                <h5>Asset Information</h5>
                <div className="review-item">
                  <label>Asset Type</label>
                  <p>{formData.assetType === 'property' ? 'Property' : 'Vehicle'}</p>
                </div>
                <div className="review-item">
                  <label>Asset Name</label>
                  <p>{asset ? asset.name : 'N/A'}</p>
                </div>
                <div className="review-item">
                  <label>Asset ID</label>
                  <p>{formData.assetId}</p>
                </div>
              </div>

              <div className="review-group">
                <h5>Claim Details</h5>
                <div className="review-item">
                  <label>Incident Type</label>
                  <p>{claimTypeLabel}</p>
                </div>
                <div className="review-item">
                  <label>Estimated Claim Amount</label>
                  <p>${parseFloat(formData.estimatedAmount || 0).toFixed(2)}</p>
                </div>
              </div>

              <div className="review-group">
                <h5>Incident Information</h5>
                <div className="review-item">
                  <label>Date of Incident</label>
                  <p>{incidentDateFormatted}</p>
                </div>
                <div className="review-item">
                  <label>Description</label>
                  <p>{formData.description || 'N/A'}</p>
                </div>
              </div>
            </div>

            {errors.submit && (
              <InlineNotification
                kind="error"
                title="Submission Error"
                subtitle={errors.submit}
              />
            )}

            <InlineNotification
              kind="info"
              title="Next Steps"
              subtitle="After submission, an adjuster will review your claim and contact you within 2 business days."
              hideCloseButton
            />
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <Grid fullWidth className="file-claim-page">
      {/* Breadcrumb Navigation */}
      <Column lg={16} md={8} sm={4} className="breadcrumb-section">
        <Breadcrumb noTrailingSlash>
          <BreadcrumbItem href="/business/dashboard">Business Dashboard</BreadcrumbItem>
          <BreadcrumbItem isCurrentPage>File a Claim</BreadcrumbItem>
        </Breadcrumb>
      </Column>

      {/* Header */}
      <Column lg={16} md={8} sm={4} className="page-header">
        <div className="header-content">
          <DocumentAdd size={32} className="page-icon" />
          <div>
            <Heading className="page-title">File a Claim</Heading>
            <p className="page-subtitle">Submit a new insurance claim for property or vehicle damage</p>
          </div>
        </div>
      </Column>

      {/* Progress Indicator */}
      <Column lg={16} md={8} sm={4} className="progress-section">
        <StepBreadcrumb steps={updatedSteps} />
      </Column>

      {/* Step Content */}
      <Column lg={12} lgOffset={2} md={8} sm={4}>
        <Tile className="form-tile">
          {renderStepContent()}
        </Tile>
      </Column>

      {/* Navigation Buttons */}
      <Column lg={12} lgOffset={2} md={8} sm={4}>
        <div className="navigation-buttons">
          <Button
            kind="secondary"
            renderIcon={ArrowLeft}
            onClick={handleBack}
            disabled={currentStep === 0}
          >
            Back
          </Button>

          <div className="right-buttons">
            <Button
              kind="ghost"
              onClick={() => navigate('/business/dashboard')}
            >
              Cancel
            </Button>

            {currentStep < steps.length - 1 ? (
              <Button
                kind="primary"
                renderIcon={ArrowRight}
                onClick={handleNext}
              >
                Next
              </Button>
            ) : (
              <Button
                kind="primary"
                renderIcon={Checkmark}
                onClick={handleSubmit}
              >
                Submit Claim
              </Button>
            )}
          </div>
        </div>
      </Column>
    </Grid>
  );
}
