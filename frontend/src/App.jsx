import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";
import AuthSuccess from "./components/Auth/AuthSuccess";
import EmailVerification from "./components/Auth/EmailVerification";
import Landing from "./components/LandingPage";
import Dashboard from "./components/Dashboard";

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Landing />} />      
        <Route path="/login" element={<Login />} />  
        <Route path="/register" element={<Register />} /> 
        <Route path="/auth/success" element={<AuthSuccess />} />
        <Route path="/verify-email" element={<EmailVerification />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;