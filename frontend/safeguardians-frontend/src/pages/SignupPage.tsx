import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "@/lib/api";

export default function SignupPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Normalize API error messages to match available fields in the UI
  function normalizeErrorMessage(message: string | undefined): string {
    if (!message) return "Registration failed";
    const lower = message.toLowerCase();
    // Common backend message mentions a 'name' that we don't collect on this form
    if (lower.includes("name, email and password are required")) {
      return "Email and password are required.";
    }
    // If any other message mentions 'name', remove that part for this UI
    if (lower.includes("name")) {
      return message.replace(/name\s*,?\s*/gi, "").replace(/^,\s*/g, "").trim() || "Email and password are required.";
    }
    return message;
  }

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

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    // Validate password strength
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long");
      setLoading(false);
      return;
    }

    try {
      const response = await api.post("/auth/register", {
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      
      if (response.status === 201) {
        // Registration successful, redirect to login
        navigate("/login", { 
          state: { message: "Account created successfully! Please sign in." }
        });
      }
    } catch (err: any) {
      setError(normalizeErrorMessage(err.response?.data?.message));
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
            <h1 className="welcome-title">Join SafeGuardians</h1>
            <p className="welcome-subtitle">
              Create your account to start protecting your property with our network
            </p>
          </div>

          {/* GDPR Notice */}
          <div className="gdpr-notice">
            <p>
              <strong>🔒 Privacy Notice:</strong> By creating an account you acknowledge GDPR compliance 
              and that this academic prototype uses dummy data only. Your information is protected 
              and will not be shared with third parties.
            </p>
          </div>

          {/* Signup Form */}
          <div className="form-section">
            <h3 className="section-title">Create Account</h3>
            
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-container">
              <div className="form-group">
                <label htmlFor="name">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                  placeholder="Enter your full name"
                  autoComplete="name"
                />
              </div>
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
                  placeholder="Create a strong password (min. 8 characters)"
                  autoComplete="new-password"
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                />
              </div>

              <div className="form-actions">
                <Link to="/login" className="btn btn-secondary">
                  Back to Login
                </Link>
                <button
                  type="submit"
                  className={`btn btn-primary ${loading ? 'loading' : ''}`}
                  disabled={loading}
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </button>
              </div>
            </form>
          </div>

          {/* Additional Info */}
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem' }}>
              Already have an account?{" "}
              <Link 
                to="/login" 
                style={{ color: 'var(--sg-purple-light)', textDecoration: 'none' }}
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


