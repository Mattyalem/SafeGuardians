import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";

interface Report {
  id: number;
  guest_name: string;
  guest_email?: string;
  guest_phone?: string;
  incident_date: string;
  incident_location: string;
  incident_type: string;
  safeguarding_category?: string;
  fraud_type?: string;
  criminal_category?: string;
  risk_level: string;
  incident_description: string;
  evidence_provided?: string;
  police_reference?: string;
  court_case_number?: string;
  financial_loss?: number;
  currency?: string;
  status: string;
  actions_taken?: string;
  follow_up_required: boolean;
  created_at: string;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterRisk, setFilterRisk] = useState("");

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      const response = await api.get("/reports", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setReports(response.data.reports || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch reports");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel.toLowerCase()) {
      case 'critical': return 'bg-red-600';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getIncidentTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'safeguarding': return '🛡️';
      case 'fraud': return '💳';
      case 'criminal': return '🚨';
      default: return '⚠️';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed': return 'text-green-600';
      case 'investigating': return 'text-yellow-600';
      case 'reported': return 'text-blue-600';
      case 'resolved': return 'text-gray-600';
      case 'appealed': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.guest_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.incident_description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !filterType || report.incident_type === filterType;
    const matchesRisk = !filterRisk || report.risk_level === filterRisk;
    
    return matchesSearch && matchesType && matchesRisk;
  });

  if (loading) {
    return (
      <div className="page-container">
        <div className="content-wrapper">
          <div className="glass-card">
            <div className="loading-spinner">Loading reports...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="glass-card">
          <div className="dashboard-header">
            <div>
              <h1 className="page-title">SafeGuardians Dashboard</h1>
              <p className="page-subtitle">
                Monitor and search guest incident reports across the network
              </p>
            </div>
            <div className="header-actions">
              <button
                onClick={() => navigate("/add")}
                className="btn btn-primary"
              >
                + Add Report
              </button>
              <button
                onClick={handleLogout}
                className="btn btn-secondary"
              >
                Logout
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* Search and Filters */}
          <div className="search-filters">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search by guest name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            
            <div className="filter-controls">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="filter-select"
              >
                <option value="">All Incident Types</option>
                <option value="safeguarding">Safeguarding</option>
                <option value="fraud">Fraud</option>
                <option value="criminal">Criminal</option>
                <option value="other">Other</option>
              </select>
              
              <select
                value={filterRisk}
                onChange={(e) => setFilterRisk(e.target.value)}
                className="filter-select"
              >
                <option value="">All Risk Levels</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          {/* Statistics */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">{reports.length}</div>
              <div className="stat-label">Total Reports</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">
                {reports.filter(r => r.risk_level === 'high' || r.risk_level === 'critical').length}
              </div>
              <div className="stat-label">High/Critical Risk</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">
                {reports.filter(r => r.follow_up_required).length}
              </div>
              <div className="stat-label">Follow-up Required</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">
                {reports.filter(r => r.status === 'confirmed').length}
              </div>
              <div className="stat-label">Confirmed Incidents</div>
            </div>
          </div>

          {/* Reports List */}
          <div className="reports-section">
            <h3 className="section-title">
              Incident Reports ({filteredReports.length})
            </h3>
            
            {filteredReports.length === 0 ? (
              <div className="no-reports">
                <p>No reports found matching your criteria.</p>
              </div>
            ) : (
              <div className="reports-grid">
                {filteredReports.map((report) => (
                  <div key={report.id} className="report-card">
                    <div className="report-header">
                      <div className="report-type">
                        <span className="type-icon">
                          {getIncidentTypeIcon(report.incident_type)}
                        </span>
                        <span className="type-text">
                          {report.incident_type.charAt(0).toUpperCase() + report.incident_type.slice(1)}
                        </span>
                      </div>
                      <div className={`risk-badge ${getRiskLevelColor(report.risk_level)}`}>
                        {report.risk_level.toUpperCase()}
                      </div>
                    </div>

                    <div className="report-content">
                      <h4 className="guest-name">{report.guest_name}</h4>
                      
                      <div className="report-details">
                        <div className="detail-row">
                          <span className="detail-label">Date:</span>
                          <span className="detail-value">
                            {new Date(report.incident_date).toLocaleDateString()}
                          </span>
                        </div>
                        
                        <div className="detail-row">
                          <span className="detail-label">Location:</span>
                          <span className="detail-value">{report.incident_location}</span>
                        </div>

                        {report.guest_email && (
                          <div className="detail-row">
                            <span className="detail-label">Email:</span>
                            <span className="detail-value">{report.guest_email}</span>
                          </div>
                        )}

                        {report.guest_phone && (
                          <div className="detail-row">
                            <span className="detail-label">Phone:</span>
                            <span className="detail-value">{report.guest_phone}</span>
                          </div>
                        )}

                        {/* Category-specific details */}
                        {report.safeguarding_category && (
                          <div className="detail-row">
                            <span className="detail-label">Safeguarding:</span>
                            <span className="detail-value">
                              {report.safeguarding_category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </span>
                          </div>
                        )}

                        {report.fraud_type && (
                          <div className="detail-row">
                            <span className="detail-label">Fraud Type:</span>
                            <span className="detail-value">
                              {report.fraud_type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </span>
                          </div>
                        )}

                        {report.criminal_category && (
                          <div className="detail-row">
                            <span className="detail-label">Criminal:</span>
                            <span className="detail-value">
                              {report.criminal_category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </span>
                          </div>
                        )}

                        {report.financial_loss && (
                          <div className="detail-row">
                            <span className="detail-label">Financial Loss:</span>
                            <span className="detail-value">
                              {report.currency} {report.financial_loss.toFixed(2)}
                            </span>
                          </div>
                        )}

                        <div className="detail-row">
                          <span className="detail-label">Status:</span>
                          <span className={`detail-value ${getStatusColor(report.status)}`}>
                            {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                          </span>
                        </div>

                        {report.follow_up_required && (
                          <div className="detail-row">
                            <span className="detail-label">Follow-up:</span>
                            <span className="detail-value text-orange-600">Required</span>
                          </div>
                        )}
                      </div>

                      <div className="report-description">
                        <p>{report.incident_description}</p>
                      </div>

                      {report.evidence_provided && (
                        <div className="evidence-section">
                          <strong>Evidence:</strong> {report.evidence_provided}
                        </div>
                      )}

                      {report.actions_taken && (
                        <div className="actions-section">
                          <strong>Actions Taken:</strong> {report.actions_taken}
                        </div>
                      )}

                      {report.police_reference && (
                        <div className="legal-section">
                          <strong>Police Ref:</strong> {report.police_reference}
                        </div>
                      )}

                      {report.court_case_number && (
                        <div className="legal-section">
                          <strong>Court Case:</strong> {report.court_case_number}
                        </div>
                      )}
                    </div>

                    <div className="report-footer">
                      <span className="report-date">
                        Reported: {new Date(report.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


