
import { useState } from "react";

function VendorRegistration({ authorizedRequest, onRegistered, onBack }) {
  const [storeName, setStoreName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const validatePhone = (value) => {
    return /^[6-9]\d{9}$/.test(value);
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);

    setPhone(value);
    setPhoneError("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setPhoneError("");

    if (!storeName.trim() || !phone.trim() || !address.trim()) {
      setError("Please fill in all the fields.");
      return;
    }

    if (!validatePhone(phone)) {
      setPhoneError(
        "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await authorizedRequest(
        "/api/vendor/register/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            store_name: storeName.trim(),
            phone: phone,
            address: address.trim(),
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const messages = Object.entries(data)
          .map(([field, value]) => {
            const message = Array.isArray(value)
              ? value.join(", ")
              : String(value);
            return `${field}: ${message}`;
          })
          .join(" | ");

        throw new Error(
          messages || "Vendor registration failed."
        );
      }

      onRegistered(data);
    } catch (err) {
      setError(
        err.message === "SESSION_EXPIRED"
          ? "Your session expired. Please log in again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      style={{
        minHeight: "75vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "50px 20px",
        background: "#f4f8f1",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "550px",
          background: "#ffffff",
          padding: "35px",
          borderRadius: "18px",
          boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
        }}
      >
        <h2 style={{ color: "#194b38", marginBottom: "10px" }}>
          Become a FreshCart Vendor
        </h2>

        <p style={{ color: "#718078", marginBottom: "25px" }}>
          Register your store and start selling your products
          on FreshCart.
        </p>

        <form onSubmit={handleSubmit}>
          <label style={labelStyle}>Store Name</label>
          <input
            style={inputStyle}
            type="text"
            placeholder="Enter your store name"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            required
          />

          <label style={labelStyle}>Phone Number</label>
          <input
            style={inputStyle}
            type="tel"
            placeholder="Enter 10-digit mobile number"
            value={phone}
            onChange={handlePhoneChange}
            inputMode="numeric"
            maxLength={10}
            required
          />

          {phoneError && (
            <p
              role="alert"
              style={{
                color: "#c0392b",
                fontSize: "13px",
                marginTop: "-12px",
                marginBottom: "18px",
              }}
            >
              {phoneError}
            </p>
          )}

          <label style={labelStyle}>Store Address</label>
          <textarea
            style={{
              ...inputStyle,
              minHeight: "110px",
              resize: "vertical",
            }}
            placeholder="Enter your store address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />

          {error && (
            <p
              role="alert"
              style={{
                color: "#c0392b",
                background: "#fdecea",
                padding: "12px",
                borderRadius: "8px",
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...buttonStyle,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Registering..." : "Register as Vendor"}
          </button>

          <button
            type="button"
            onClick={onBack}
            style={{
              ...buttonStyle,
              background: "#edf3e9",
              color: "#194b38",
              marginTop: "10px",
            }}
          >
            Back to Store
          </button>
        </form>
      </div>
    </section>
  );
}

const labelStyle = {
  display: "block",
  marginBottom: "7px",
  color: "#194b38",
  fontWeight: 600,
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "13px",
  marginBottom: "20px",
  border: "1px solid #d6e1d4",
  borderRadius: "8px",
  fontSize: "15px",
  fontFamily: "inherit",
};

const buttonStyle = {
  width: "100%",
  padding: "14px",
  border: "none",
  borderRadius: "9px",
  background: "#194b38",
  color: "#ffffff",
  fontWeight: 600,
  fontSize: "15px",
  cursor: "pointer",
};

export default VendorRegistration;
