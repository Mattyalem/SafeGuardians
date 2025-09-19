import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "@/lib/api";

export default function LoginPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", formData);
      
      if (response.status === 200) {
        const { access_token } = response.data;
        localStorage.setItem("token", access_token);
        navigate("/");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="content-wrapper">
        <div className="glass-card">
          {/* Welcome Section */}
          <div className="welcome-section">
            <h1 className="welcome-title">Welcome back</h1>
            <p className="welcome-subtitle">
              Sign in to your SafeGuardians account to continue protecting your property
            </p>
          </div>

          {/* GDPR Notice */}
          <div className="gdpr-notice">
            <p>
              <strong>🔒 Privacy Notice:</strong> By logging in you acknowledge GDPR compliance 
              and that this academic prototype uses dummy data only. Your information is protected 
              and will not be shared with third parties.
            </p>
          </div>

          {/* Login Form */}
          <div className="form-section">
            <h3 className="section-title">Sign In</h3>
            
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-container">
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                  placeholder="Enter your email address"
                  autoComplete="email"
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
              </div>

              <div className="form-actions">
                <Link to="/signup" className="btn btn-secondary">
                  Create Account
                </Link>
                <button
                  type="submit"
                  className={`btn btn-primary ${loading ? 'loading' : ''}`}
                  disabled={loading}
                >
                  {loading ? "Signing In..." : "Sign In"}
                </button>
              </div>
            </form>
          </div>

          {/* Additional Info */}
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem' }}>
              Need help? Contact support at{" "}
              <a 
                href="mailto:support@safeguardians.com" 
                style={{ color: 'var(--sg-purple-light)', textDecoration: 'none' }}
              >
                support@safeguardians.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


