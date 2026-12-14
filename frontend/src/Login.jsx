
import { useState } from "react";
import { ShoppingBasket, Eye, EyeOff } from "lucide-react";

import {
  apiFetch,
  saveTokens,
  clearTokens,
} from "./api";

function Login({ onLogin, onRegister }) {
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      clearTokens();

      const response = await apiFetch("/api/token/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: loginIdentifier.trim(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.error ||
            "Invalid email/username or password."
        );
      }

      if (!data.access || !data.refresh) {
        throw new Error("The server did not return valid login tokens.");
      }

      saveTokens(data.access, data.refresh);

      const profileResponse = await apiFetch(
        "/api/users/profile/",
        {
          method: "GET",
        }
      );

      const profileData = await profileResponse.json().catch(() => ({}));

      if (!profileResponse.ok) {
        throw new Error(
          profileData.detail ||
            profileData.error ||
            "Unable to load your profile."
        );
      }

      onLogin(data.access, profileData);

    } catch (err) {
      console.error("Login error:", err);
      clearTokens();

      setError(
        err.message || "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>
          <ShoppingBasket size={30} />
          <span>FreshCart</span>
        </div>

        <h1 style={styles.heading}>Welcome Back!</h1>

        <p style={styles.subtitle}>
          Login to continue shopping fresh.
        </p>

        <form onSubmit={handleLogin}>
          <label style={styles.label}>
            Email or Username
          </label>

          <input
            style={styles.input}
            type="text"
            placeholder="Enter your email or username"
            value={loginIdentifier}
            onChange={(e) => setLoginIdentifier(e.target.value)}
            autoComplete="username"
            required
          />

          <label style={styles.label}>Password</label>

          <div style={styles.passwordBox}>
            <input
              style={styles.passwordInput}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              style={styles.eyeButton}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>

          {error && <p style={styles.error}>{error}</p>}

          <button
            type="submit"
            style={{
              ...styles.loginButton,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p style={styles.footer}>
          Fresh groceries, delivered to your door.
        </p>

        {onRegister && (
          <p style={styles.footer}>
            New to FreshCart?{" "}
            <button
              type="button"
              onClick={onRegister}
              style={{
                border: "none",
                background: "transparent",
                color: "#247447",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Create an account
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f4f8f1",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
  },

  card: {
    width: "100%",
    maxWidth: "420px",
    background: "#ffffff",
    padding: "40px 32px",
    borderRadius: "18px",
    boxShadow: "0 10px 35px rgba(0,0,0,0.08)",
  },

  logo: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    color: "#247447",
    fontSize: "26px",
    fontWeight: "bold",
    marginBottom: "28px",
  },

  heading: {
    textAlign: "center",
    color: "#193b2d",
    marginBottom: "8px",
  },

  subtitle: {
    textAlign: "center",
    color: "#777",
    marginBottom: "30px",
  },

  label: {
    display: "block",
    marginBottom: "8px",
    marginTop: "18px",
    color: "#193b2d",
    fontWeight: "600",
  },

  input: {
    width: "100%",
    padding: "13px",
    border: "1px solid #d8e2d9",
    borderRadius: "8px",
    fontSize: "15px",
    outlineColor: "#247447",
    boxSizing: "border-box",
  },

  passwordBox: {
    display: "flex",
    alignItems: "center",
    border: "1px solid #d8e2d9",
    borderRadius: "8px",
  },

  passwordInput: {
    flex: 1,
    minWidth: 0,
    padding: "13px",
    border: "none",
    outline: "none",
    fontSize: "15px",
    background: "transparent",
  },

  eyeButton: {
    border: "none",
    background: "transparent",
    padding: "10px",
    cursor: "pointer",
    color: "#555",
  },

  error: {
    color: "#d32f2f",
    fontSize: "14px",
    marginTop: "12px",
  },

  loginButton: {
    width: "100%",
    padding: "14px",
    marginTop: "25px",
    border: "none",
    borderRadius: "8px",
    background: "#247447",
    color: "#ffffff",
    fontSize: "16px",
    fontWeight: "bold",
  },

  footer: {
    textAlign: "center",
    color: "#888",
    fontSize: "13px",
    marginTop: "25px",
  },
};

export default Login;
