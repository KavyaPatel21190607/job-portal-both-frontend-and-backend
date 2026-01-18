import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaUser, FaLock, FaEye, FaEyeSlash, FaBriefcase } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useAuth } from "../../context/AuthContext";
import "./Auth.css";

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, loginWithGoogle } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "candidate",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check for error parameter in URL (from Google OAuth failure)
    const errorParam = searchParams.get('error');
    if (errorParam === 'google_auth_failed') {
      setError("Google authentication failed. Please register first or try again.");
    } else if (errorParam === 'auth_failed') {
      setError("Authentication failed. Please make sure you've registered and verified your email.");
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    // Basic validation
    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      const result = await login(formData);
      
      if (result.success) {
        navigate("/dashboard");
      } else {
        setError(result.message || "Login failed. Please try again.");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Google Login
  const handleGoogleLogin = () => {
    loginWithGoogle();
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Job Listing Portal</h1>
        <h2>Login</h2>

        {error && <div style={{color: "#ff6b6b", marginBottom: "10px", fontSize: "14px"}}>{error}</div>}

        {/* Role Selection */}
        <div style={{ marginBottom: "25px", marginTop: "10px" }}>
          <label style={{ display: "block", marginBottom: "12px", color: "#2c3e50", fontWeight: "600", fontSize: "16px" }}>
            Login as:
          </label>
          <div style={{ display: "flex", gap: "15px" }}>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: "candidate" })}
              style={{
                flex: 1,
                padding: "12px",
                border: formData.role === "candidate" ? "2px solid #3b5998" : "2px solid #ddd",
                borderRadius: "8px",
                background: formData.role === "candidate" ? "#e8f0fe" : "white",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "all 0.3s ease",
                fontSize: "15px",
                fontWeight: formData.role === "candidate" ? "600" : "500",
                color: formData.role === "candidate" ? "#3b5998" : "#666"
              }}
            >
              <FaUser size={18} />
              <span>Candidate</span>
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: "employer" })}
              style={{
                flex: 1,
                padding: "12px",
                border: formData.role === "employer" ? "2px solid #3b5998" : "2px solid #ddd",
                borderRadius: "8px",
                background: formData.role === "employer" ? "#e8f0fe" : "white",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "all 0.3s ease",
                fontSize: "15px",
                fontWeight: formData.role === "employer" ? "600" : "500",
                color: formData.role === "employer" ? "#3b5998" : "#666"
              }}
            >
              <FaBriefcase size={18} />
              <span>Employer</span>
            </button>
          </div>
        </div>

        {/* LOGIN FORM */}
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <span className="input-icon">
              <FaUser />
            </span>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <span className="input-icon">
              <FaLock />
            </span>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <span
              className="input-icon right"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* DIVIDER */}
        <div className="divider">or</div>

        {/* GOOGLE LOGIN */}
        <button className="google-btn" onClick={handleGoogleLogin}>
          <FcGoogle />
          <span>Continue with Google</span>
        </button>

        <p>
          Don’t have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;