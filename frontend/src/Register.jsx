
import { useState } from "react";
import {
  ShoppingBasket,
  User,
  Store,
} from "lucide-react";

import { apiFetch } from "./api";
import "./Register.css";

export default function Register({ onRegistered, onBackToLogin }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [role, setRole] = useState("customer");

  const [storeName, setStoreName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      role === "vendor" &&
      (!storeName.trim() || !phone.trim() || !address.trim())
    ) {
      setError("Please complete all store details.");
      return;
    }

    setLoading(true);

    try {
      const registrationData = {
        username: username.trim(),
        email: email.trim(),
        password,
        role,
      };

      if (role === "vendor") {
        registrationData.store_name = storeName.trim();
        registrationData.phone = phone.trim();
        registrationData.address = address.trim();
      }

      const response = await apiFetch(
        "/api/users/register/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(registrationData),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const messages = Object.entries(data)
          .map(([field, value]) => {
            const message = Array.isArray(value)
              ? value.join(", ")
              : typeof value === "object"
                ? JSON.stringify(value)
                : String(value);

            return `${field}: ${message}`;
          })
          .join(" ");

        throw new Error(
          messages || data.detail || "Registration failed."
        );
      }

      setSuccess(
        `${role === "vendor" ? "Vendor" : "Customer"} account created successfully. Please log in.`
      );

      setTimeout(() => {
        onRegistered?.();
      }, 900);

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <form className="register-card" onSubmit={submit}>

        <div className="register-logo">
          <ShoppingBasket size={28} />
          FreshCart
        </div>

        <h1>Create Account</h1>

        <p className="register-description">
          Join FreshCart and enjoy fresh groceries delivered to your door.
        </p>

        <label>
          Username
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
            minLength={3}
            required
          />
        </label>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email address"
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            minLength={8}
            required
          />
        </label>

        {/* Account Type Selection */}
        <div className="register-role-section">

          <strong className="register-role-heading">
            Choose Account Type
          </strong>

          <div className="register-role-options">

            <button
              type="button"
              className={`register-role-card ${
                role === "customer" ? "selected" : ""
              }`}
              onClick={() => setRole("customer")}
              aria-pressed={role === "customer"}
            >
              <User size={25} />
              <span>Customer</span>
              <small>Shop groceries</small>
            </button>

            <button
              type="button"
              className={`register-role-card ${
                role === "vendor" ? "selected" : ""
              }`}
              onClick={() => setRole("vendor")}
              aria-pressed={role === "vendor"}
            >
              <Store size={25} />
              <span>Vendor</span>
              <small>Sell your products</small>
            </button>

          </div>
        </div>

        {/* Vendor Information */}
        {role === "vendor" && (
          <div className="vendor-registration-fields">

            <h3>
              <Store size={19} />
              Store Information
            </h3>

            <label>
              Store Name
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Enter your store name"
                maxLength={200}
                required
              />
            </label>

            <label>
              Phone Number
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                maxLength={15}
                required
              />
            </label>

            <label>
              Store Address
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your complete store address"
                rows={3}
                required
              />
            </label>

          </div>
        )}

        {error && (
          <p className="register-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="register-success" role="status">
            {success}
          </p>
        )}

        <button
          type="submit"
          className="register-submit-button"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="register-footer">
          Already have an account?{" "}
          <button
            type="button"
            onClick={onBackToLogin}
          >
            Login
          </button>
        </p>

      </form>
    </div>
  );
}
