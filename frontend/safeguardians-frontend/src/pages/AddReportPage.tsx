import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";

export default function AddReportPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    guest_name: "",
    guest_email: "",
    guest_phone: "",
    guest_id_number: "",
    guest_address: "",
    incident_date: "",
    incident_location: "",
    incident_type: "",
    safeguarding_category: "",
    fraud_type: "",
    criminal_category: "",
    risk_level: "medium",
    incident_description: "",
    evidence_provided: "",
    police_reference: "",
    court_case_number: "",
    financial_loss: "",
    currency: "GBP",
    actions_taken: "",
    follow_up_required: false
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Authentication required");
        return;
      }

      const response = await api.post("/reports", {
        ...formData,
        financial_loss: formData.financial_loss ? parseFloat(formData.financial_loss) : null
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 201) {
        navigate("/dashboard");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create report");
    } finally {
      setLoading(false);
    }
  };

  const renderIncidentTypeFields = () => {
    switch (formData.incident_type) {
      case 'safeguarding':
        return (
          <div className="form-group">
            <label htmlFor="safeguarding_category">Safeguarding Category *</label>
            <select
              id="safeguarding_category"
              name="safeguarding_category"
              value={formData.safeguarding_category}
              onChange={handleInputChange}
              required
              className="form-input"
            >
              <option value="">Select Category</option>
              <option value="child_protection">Child Protection</option>
              <option value="vulnerable_adult">Vulnerable Adult</option>
              <option value="domestic_abuse">Domestic Abuse</option>
              <option value="harassment">Harassment</option>
              <option value="other">Other</option>
            </select>
          </div>
        );
      case 'fraud':
        return (
          <>
            <div className="form-group">
              <label htmlFor="fraud_type">Fraud Type *</label>
              <select
                id="fraud_type"
                name="fraud_type"
                value={formData.fraud_type}
                onChange={handleInputChange}
                required
                className="form-input"
              >
                <option value="">Select Fraud Type</option>
                <option value="credit_card_fraud">Credit Card Fraud</option>
                <option value="booking_scam">Booking Scam</option>
                <option value="identity_theft">Identity Theft</option>
                <option value="payment_abuse">Payment Abuse</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="financial_loss">Financial Loss (£)</label>
              <input
                type="number"
                id="financial_loss"
                name="financial_loss"
                value={formData.financial_loss}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                className="form-input"
                placeholder="0.00"
              />
            </div>
          </>
        );
      case 'criminal':
        return (
          <div className="form-group">
            <label htmlFor="criminal_category">Criminal Category *</label>
            <select
              id="criminal_category"
              name="criminal_category"
              value={formData.criminal_category}
              onChange={handleInputChange}
              required
              className="form-input"
            >
              <option value="">Select Category</option>
              <option value="theft">Theft</option>
              <option value="assault">Assault</option>
              <option value="drugs">Drugs</option>
              <option value="damage_property">Property Damage</option>
              <option value="other">Other</option>
            </select>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="glass-card">
          <h1 className="page-title">Report Guest Incident</h1>
          <p className="page-subtitle">
            Share information about guests who have caused safeguarding issues, fraud, or criminal activity
          </p>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-container">
            {/* Guest Information Section */}
            <div className="form-section">
              <h3 className="section-title">Guest Information</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="guest_name">Guest Name *</label>
                  <input
                    type="text"
                    id="guest_name"
                    name="guest_name"
                    value={formData.guest_name}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                    placeholder="Full name of the guest"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="guest_email">Guest Email</label>
                  <input
                    type="email"
                    id="guest_email"
                    name="guest_email"
                    value={formData.guest_email}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="guest@email.com"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="guest_phone">Guest Phone</label>
                  <input
                    type="tel"
                    id="guest_phone"
                    name="guest_phone"
                    value={formData.guest_phone}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="+44 7911 123456"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="guest_id_number">ID Number</label>
                  <input
                    type="text"
                    id="guest_id_number"
                    name="guest_id_number"
                    value={formData.guest_id_number}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="Passport, Driver's License, etc."
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="guest_address">Guest Address</label>
                  <textarea
                    id="guest_address"
                    name="guest_address"
                    value={formData.guest_address}
                    onChange={handleInputChange}
                    className="form-input"
                    rows={2}
                    placeholder="Full address of the guest"
                  />
                </div>
              </div>
            </div>

            {/* Incident Details Section */}
            <div className="form-section">
              <h3 className="section-title">Incident Details</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="incident_date">Incident Date *</label>
                  <input
                    type="date"
                    id="incident_date"
                    name="incident_date"
                    value={formData.incident_date}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="incident_location">Incident Location *</label>
                  <input
                    type="text"
                    id="incident_location"
                    name="incident_location"
                    value={formData.incident_location}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                    placeholder="Hotel/Hostel name and location"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="incident_type">Incident Type *</label>
                  <select
                    id="incident_type"
                    name="incident_type"
                    value={formData.incident_type}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                  >
                    <option value="">Select Incident Type</option>
                    <option value="safeguarding">Safeguarding Issue</option>
                    <option value="fraud">Fraud</option>
                    <option value="criminal">Criminal Activity</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="risk_level">Risk Level *</label>
                  <select
                    id="risk_level"
                    name="risk_level"
                    value={formData.risk_level}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              {/* Dynamic fields based on incident type */}
              {renderIncidentTypeFields()}
            </div>

            {/* Incident Description Section */}
            <div className="form-section">
              <h3 className="section-title">Incident Description</h3>
              <div className="form-group">
                <label htmlFor="incident_description">Detailed Description *</label>
                <textarea
                  id="incident_description"
                  name="incident_description"
                  value={formData.incident_description}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                  rows={4}
                  placeholder="Provide a detailed description of what happened..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="evidence_provided">Evidence Provided</label>
                <textarea
                  id="evidence_provided"
                  name="evidence_provided"
                  value={formData.evidence_provided}
                  onChange={handleInputChange}
                  className="form-input"
                  rows={3}
                  placeholder="Describe any evidence available (CCTV, photos, documents, etc.)"
                />
              </div>
            </div>

            {/* Legal & Financial Section */}
            <div className="form-section">
              <h3 className="section-title">Legal & Financial Information</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="police_reference">Police Reference</label>
                  <input
                    type="text"
                    id="police_reference"
                    name="police_reference"
                    value={formData.police_reference}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="Police case number if applicable"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="court_case_number">Court Case Number</label>
                  <input
                    type="text"
                    id="court_case_number"
                    name="court_case_number"
                    value={formData.court_case_number}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="Court reference if applicable"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="currency">Currency</label>
                  <select
                    id="currency"
                    name="currency"
                    value={formData.currency}
                    onChange={handleInputChange}
                    className="form-input"
                  >
                    <option value="GBP">GBP (£)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Actions & Follow-up Section */}
            <div className="form-section">
              <h3 className="section-title">Actions & Follow-up</h3>
              <div className="form-group">
                <label htmlFor="actions_taken">Actions Taken</label>
                <textarea
                  id="actions_taken"
                  name="actions_taken"
                  value={formData.actions_taken}
                  onChange={handleInputChange}
                  className="form-input"
                  rows={3}
                  placeholder="What actions were taken by your property? (e.g., guest removed, police called, etc.)"
                />
              </div>

              <div className="form-group checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="follow_up_required"
                    checked={formData.follow_up_required}
                    onChange={handleInputChange}
                    className="checkbox-input"
                  />
                  <span className="checkmark"></span>
                  Follow-up action required
                </label>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="btn btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? "Creating Report..." : "Create Report"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


