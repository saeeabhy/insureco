import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Select,
  SelectItem,
} from '@carbon/react';
import { ArrowLeft, ArrowRight, Checkmark, DocumentAdd } from '@carbon/icons-react';
import StepBreadcrumb from '../components/StepBreadcrumb';
import './FileClaimWizard.scss';

/**
 * FileClaimWizard - Multi-step claim filing process for consumers
 * Step 1: Claim Type
 * Step 2: Incident Details
 * Step 3: Description
 * Step 4: Review & Submit
 */
export default function FileClaimWizard() {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    claimType: '',
    policyType: '',
    incidentDate: '',
    incidentTime: '',
    incidentLocation: '',
    description: '',
    policeReportFiled: '',
    policeReportNumber: '',
    witnessName: '',
    estimatedDamage: '',
  });

  const [errors, setErrors] = useState({});

  const steps = [
    { label: 'Claim Type', status: 'current' },
    { label: 'Incident Details', status: 'incomplete' },
    { label: 'Description', status: 'incomplete' },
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

  const policyOptions = [
    { id: 'auto', text: 'Auto Insurance' },
    { id: 'home', text: 'Home Insurance' },
    { id: 'other', text: 'Other' },
  ];

  const autoClaimTypes = [
    { id: 'collision', text: 'Collision' },
    { id: 'theft', text: 'Theft' },
    { id: 'vandalism', text: 'Vandalism' },
    { id: 'windshield', text: 'Windshield Damage' },
    { id: 'accident', text: 'Accident' },
    { id: 'other', text: 'Other' },
  ];

  const homeClaimTypes = [
    { id: 'fire', text: 'Fire Damage' },
    { id: 'water-damage', text: 'Water Damage' },
    { id: 'theft', text: 'Theft/Burglary' },
    { id: 'storm-damage', text: 'Storm/Wind Damage' },
    { id: 'vandalism', text: 'Vandalism' },
    { id: 'other', text: 'Other' },
  ];

  const otherClaimTypes = [
    { id: 'other', text: 'Other' },
  ];

  const getClaimTypeOptions = () => {
    switch (formData.policyType) {
      case 'auto':
        return autoClaimTypes;
      case 'home':
        return homeClaimTypes;
      case 'other':
        return otherClaimTypes;
      default:
        return [];
    }
  };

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
      if (!formData.policyType) newErrors.policyType = 'Please select a policy type';
      if (!formData.claimType) newErrors.claimType = 'Please select a claim type';
    } else if (step === 1) {
      if (!formData.incidentDate) newErrors.incidentDate = 'Please provide incident date';
      if (!formData.incidentLocation) newErrors.incidentLocation = 'Please provide incident location';
    } else if (step === 2) {
      if (!formData.description || formData.description.length < 20) {
        newErrors.description = 'Please provide a detailed description (at least 20 characters)';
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
    // Generate claim ID
    const claimId = `CLM-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(5, '0')}`;

    // Create new claim object
    const newClaim = {
      id: claimId,
      type: formData.claimType,
      policyType: formData.policyType,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }),
      status: 'In Review',
      amount: formData.estimatedDamage ? `$${formData.estimatedDamage}` : 'Pending',
      description: formData.description,
      incidentDate: formData.incidentDate,
      incidentLocation: formData.incidentLocation,
      submittedDate: new Date().toISOString(),
    };

    // Get existing claims from localStorage
    const existingClaims = JSON.parse(localStorage.getItem('userClaims') || '[]');

    // Add new claim to the beginning of the array
    const updatedClaims = [newClaim, ...existingClaims];

    // Save to localStorage
    localStorage.setItem('userClaims', JSON.stringify(updatedClaims));

    // Navigate back to dashboard
    navigate('/dashboard', {
      state: {
        notification: {
          kind: 'success',
          title: 'Claim filed successfully',
          subtitle: `Your claim ${claimId} has been submitted and is being reviewed. An adjuster will contact you within 2 business days.`,
        },
      },
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="step-content">
            <Heading className="step-title">Claim Type</Heading>
            <p className="step-description">Tell us what type of insurance policy and claim this is for.</p>

            <Form>
              <Dropdown
                id="policy-type"
                titleText="Policy Type"
                label="Select your policy type"
                items={policyOptions}
                itemToString={(item) => item ? item.text : ''}
                selectedItem={policyOptions.find(p => p.id === formData.policyType)}
                onChange={({ selectedItem }) => {
                  handleInputChange('policyType', selectedItem?.id || '');
                  handleInputChange('claimType', ''); // Reset claim type when policy changes
                }}
                invalid={!!errors.policyType}
                invalidText={errors.policyType}
              />

              {formData.policyType && (
                <Dropdown
                  id="claim-type"
                  titleText="Claim Type"
                  label="Select claim type"
                  items={getClaimTypeOptions()}
                  itemToString={(item) => item ? item.text : ''}
                  selectedItem={getClaimTypeOptions().find(c => c.id === formData.claimType)}
                  onChange={({ selectedItem }) => handleInputChange('claimType', selectedItem?.id || '')}
                  invalid={!!errors.claimType}
                  invalidText={errors.claimType}
                />
              )}
            </Form>
          </div>
        );

      case 1:
        return (
          <div className="step-content">
            <Heading className="step-title">Incident Details</Heading>
            <p className="step-description">Provide information about when and where the incident occurred.</p>

            <Form>
              <DatePicker
                datePickerType="single"
                onChange={(dates) => handleInputChange('incidentDate', dates[0] || '')}
              >
                <DatePickerInput
                  id="incident-date"
                  labelText="Incident Date"
                  placeholder="mm/dd/yyyy"
                  invalid={!!errors.incidentDate}
                  invalidText={errors.incidentDate}
                />
              </DatePicker>

              <TextInput
                id="incident-time"
                labelText="Incident Time (Optional)"
                placeholder="e.g., 3:30 PM"
                value={formData.incidentTime}
                onChange={(e) => handleInputChange('incidentTime', e.target.value)}
              />

              <TextInput
                id="incident-location"
                labelText="Incident Location"
                placeholder="e.g., 123 Main St, San Francisco, CA"
                value={formData.incidentLocation}
                onChange={(e) => handleInputChange('incidentLocation', e.target.value)}
                invalid={!!errors.incidentLocation}
                invalidText={errors.incidentLocation}
              />

              <TextInput
                id="estimated-damage"
                labelText="Estimated Damage Amount (Optional)"
                placeholder="e.g., 2500"
                value={formData.estimatedDamage}
                onChange={(e) => handleInputChange('estimatedDamage', e.target.value)}
              />
            </Form>
          </div>
        );

      case 2:
        return (
          <div className="step-content">
            <Heading className="step-title">Description</Heading>
            <p className="step-description">Provide detailed information about what happened.</p>

            <Form>
              <TextArea
                id="description"
                labelText="Description of Incident"
                placeholder="Describe what happened in detail..."
                rows={6}
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                invalid={!!errors.description}
                invalidText={errors.description}
                helperText="Please provide as much detail as possible (minimum 20 characters)"
              />

              <RadioButtonGroup
                legendText="Was a police report filed?"
                name="policeReportFiled"
                valueSelected={formData.policeReportFiled}
                onChange={(value) => handleInputChange('policeReportFiled', value)}
              >
                <RadioButton labelText="Yes" value="yes" id="police-yes" />
                <RadioButton labelText="No" value="no" id="police-no" />
              </RadioButtonGroup>

              {formData.policeReportFiled === 'yes' && (
                <TextInput
                  id="police-report-number"
                  labelText="Police Report Number"
                  placeholder="e.g., PR-2024-12345"
                  value={formData.policeReportNumber}
                  onChange={(e) => handleInputChange('policeReportNumber', e.target.value)}
                />
              )}

              <TextInput
                id="witness-name"
                labelText="Witness Name (Optional)"
                placeholder="e.g., John Smith"
                value={formData.witnessName}
                onChange={(e) => handleInputChange('witnessName', e.target.value)}
              />
            </Form>
          </div>
        );

      case 3:
        return (
          <div className="step-content">
            <Heading className="step-title">Review & Submit</Heading>
            <p className="step-description">Please review your claim information before submitting.</p>

            <div className="review-section">
              <div className="review-group">
                <h5>Claim Information</h5>
                <div className="review-item">
                  <label>Policy Type</label>
                  <p>{policyOptions.find(p => p.id === formData.policyType)?.text || 'N/A'}</p>
                </div>
                <div className="review-item">
                  <label>Claim Type</label>
                  <p>{getClaimTypeOptions().find(c => c.id === formData.claimType)?.text || 'N/A'}</p>
                </div>
              </div>

              <div className="review-group">
                <h5>Incident Details</h5>
                <div className="review-item">
                  <label>Incident Date</label>
                  <p>{formData.incidentDate ? new Date(formData.incidentDate).toLocaleDateString() : 'N/A'}</p>
                </div>
                <div className="review-item">
                  <label>Incident Location</label>
                  <p>{formData.incidentLocation || 'N/A'}</p>
                </div>
                {formData.incidentTime && (
                  <div className="review-item">
                    <label>Incident Time</label>
                    <p>{formData.incidentTime}</p>
                  </div>
                )}
                {formData.estimatedDamage && (
                  <div className="review-item">
                    <label>Estimated Damage</label>
                    <p>${formData.estimatedDamage}</p>
                  </div>
                )}
              </div>

              <div className="review-group">
                <h5>Incident Description</h5>
                <div className="review-item">
                  <label>Description</label>
                  <p>{formData.description || 'N/A'}</p>
                </div>
                <div className="review-item">
                  <label>Police Report Filed</label>
                  <p>{formData.policeReportFiled === 'yes' ? 'Yes' : formData.policeReportFiled === 'no' ? 'No' : 'Not specified'}</p>
                </div>
                {formData.policeReportFiled === 'yes' && formData.policeReportNumber && (
                  <div className="review-item">
                    <label>Police Report Number</label>
                    <p>{formData.policeReportNumber}</p>
                  </div>
                )}
                {formData.witnessName && (
                  <div className="review-item">
                    <label>Witness Name</label>
                    <p>{formData.witnessName}</p>
                  </div>
                )}
              </div>
            </div>

            <InlineNotification
              kind="info"
              title="Next Steps"
              subtitle="After submission, an adjuster will review your claim and contact you within 2 business days."
              hideCloseButton
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Grid fullWidth className="file-claim-wizard">
      {/* Breadcrumb Navigation */}
      <Column lg={16} md={8} sm={4} className="breadcrumb-section">
        <Breadcrumb noTrailingSlash>
          <BreadcrumbItem href="/dashboard">My Dashboard</BreadcrumbItem>
          <BreadcrumbItem isCurrentPage>File a Claim</BreadcrumbItem>
        </Breadcrumb>
      </Column>

      {/* Header */}
      <Column lg={16} md={8} sm={4} className="page-header">
        <div className="header-content">
          <DocumentAdd size={32} className="page-icon" />
          <div>
            <Heading className="page-title">File a Claim</Heading>
            <p className="page-subtitle">Submit a new insurance claim in just a few minutes</p>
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
              onClick={() => navigate('/dashboard')}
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
