import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUser,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaBriefcase,
  FaUserTie,
} from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { FcGoogle } from "react-icons/fc";
import { useAuth } from "../../context/AuthContext";
import "./Auth.css";

const Register = () => {
  const navigate = useNavigate();
  const { register, loginWithGoogle } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "candidate",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setLoading(true);

    // Basic validation
    if (!formData.name || !formData.email || !formData.password || !formData.role) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      setLoading(false);
      return;
    }

    // Password validation
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    try {
      const result = await register(formData);
      
      if (result.success) {
        setSuccessMessage("Registration successful! Please check your email to verify your account.");
        setFormData({ name: "", email: "", password: "", role: "candidate" });
        
        // Redirect to login after 5 seconds
        setTimeout(() => {
          navigate("/login");
        }, 5000);
      } else {
        setError(result.message || "Registration failed. Please try again.");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Google Register
  const handleGoogleRegister = () => {
    loginWithGoogle();
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Job Listing Portal</h1>
        <h2>Register</h2>

        {error && <div style={{color: "#ff6b6b", marginBottom: "10px", fontSize: "14px", padding: "10px", background: "#ffe5e5", borderRadius: "5px"}}>{error}</div>}
        {successMessage && <div style={{color: "#4caf50", marginBottom: "10px", fontSize: "14px", padding: "10px", background: "#e8f5e9", borderRadius: "5px"}}>{successMessage}</div>}

        {/* Role Selection - MOVED TO TOP */}
        <div style={{ marginBottom: "25px", marginTop: "10px" }}>
          <label style={{ display: "block", marginBottom: "12px", color: "#2c3e50", fontWeight: "600", fontSize: "16px" }}>
            Register as:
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

          {/* FORM */}
          <form onSubmit={handleSubmit}>
            {/* Username */}
            <div className="input-group">
              <span className="input-icon">
                <FaUser />
              </span>
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            {/* Email */}
            <div className="input-group">
              <span className="input-icon">
                <MdEmail />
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

          {/* Password */}
          <div className="input-group">
            <span className="input-icon">
              <FaLock />
            </span>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password (min 6 characters)"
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
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        {/* DIVIDER */}
        <div className="divider">or</div>

        {/* GOOGLE REGISTER */}
        <button className="google-btn" onClick={handleGoogleRegister}>
          <FcGoogle />
          <span>Continue with Google</span>
        </button>

        <p>
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
