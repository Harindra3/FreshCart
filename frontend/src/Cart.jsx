
import { useState } from "react";
import {
  ShoppingBag,
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  MapPin,
  Store,
  User,
} from "lucide-react";
import "./Cart.css";

const emptyAddress = {
  full_name: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

function Cart({
  cartItems = [],
  onContinueShopping,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  isPlacingOrder = false,
}) {
  const [address, setAddress] = useState(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [deliverySlot, setDeliverySlot] = useState("MORNING");
  const [errors, setErrors] = useState({});

  const totalAmount = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.product_price || 0) * Number(item.quantity || 0),
    0
  );

  const totalItems = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const validateField = (name, value) => {
    let error = "";

    if (!value.trim()) {
      error = "This field is required.";
    } else if (name === "phone" && !/^[6-9]\d{9}$/.test(value)) {
      error = "Enter a valid 10-digit Indian mobile number.";
    } else if (name === "pincode" && !/^\d{6}$/.test(value)) {
      error = "Enter a valid 6-digit PIN code.";
    }

    return error;
  };

  const updateAddress = (event) => {
    const { name, value } = event.target;

    let updatedValue = value;

    if (name === "phone" || name === "pincode") {
      updatedValue = value.replace(/\D/g, "");
      updatedValue =
        name === "phone"
          ? updatedValue.slice(0, 10)
          : updatedValue.slice(0, 6);
    }

    setAddress((previous) => ({
      ...previous,
      [name]: updatedValue,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: validateField(name, updatedValue),
    }));
  };

  const handlePlaceOrder = (event) => {
    event.preventDefault();

    const newErrors = {};

    Object.entries(address).forEach(([name, value]) => {
      const error = validateField(name, value);

      if (error) {
        newErrors[name] = error;
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    onPlaceOrder({
      address,
      payment_method: paymentMethod,
      delivery_slot: deliverySlot,
    });
  };

  return (
    <div className="cart-page">
      <div className="cart-header">
        <button
          className="back-to-shop"
          onClick={onContinueShopping}
        >
          <ArrowLeft size={18} /> Continue Shopping
        </button>

        <h1>Your Shopping Cart</h1>

        <p>
          {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
        </p>
      </div>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <ShoppingBag size={65} />
          <h2>Your cart is empty!</h2>
          <p>Looks like you haven't added anything yet.</p>
          <button onClick={onContinueShopping}>
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-section">
            {cartItems.map((item) => (
              <div className="cart-item" key={item.id}>
                <div className="cart-item-image">
                  {item.product_image ? (
                    <img
                      src={item.product_image}
                      alt={item.product_name}
                    />
                  ) : (
                    <ShoppingCart size={35} />
                  )}
                </div>

                <div className="cart-item-details">
                  <h3>{item.product_name}</h3>

                  <p>
                    ₹{Number(item.product_price || 0).toFixed(2)}
                    {item.product_unit
                      ? ` · ${item.product_unit}`
                      : ""}
                  </p>

                  {/* Shop and vendor information */}
                  <div className="cart-shop-details">
                    <h4>
                      <Store size={16} />
                      Shop Details
                    </h4>

                    <p>
                      <strong>Shop Name:</strong>{" "}
                      {item.vendor_store_name || "FreshCart"}
                    </p>

                    <p>
                      <User size={15} />
                      <strong>Vendor Name:</strong>{" "}
                      {item.vendor_name || "FreshCart"}
                    </p>

                    <p>
                      <MapPin size={15} />
                      <strong>Shop Address:</strong>{" "}
                      {item.vendor_address || "Not available"}
                    </p>
                  </div>

                  <div className="quantity-controls">
                    <button
                      onClick={() =>
                        onUpdateQuantity(
                          item.id,
                          Number(item.quantity) - 1
                        )
                      }
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        onUpdateQuantity(
                          item.id,
                          Number(item.quantity) + 1
                        )
                      }
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>

                    <button
                      onClick={() => onRemoveItem(item.id)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <strong>
                  ₹
                  {(
                    Number(item.product_price || 0) *
                    Number(item.quantity || 0)
                  ).toFixed(2)}
                </strong>
              </div>
            ))}
          </div>

          <form
            className="cart-summary"
            onSubmit={handlePlaceOrder}
            noValidate
          >
            <h2>Order Summary</h2>

            <div className="cart-total-row">
              <span>Items ({totalItems})</span>
              <strong>₹{totalAmount.toFixed(2)}</strong>
            </div>

            <div className="cart-total-row">
              <span>Delivery</span>
              <strong>Free</strong>
            </div>

            <div className="cart-total-row cart-grand-total">
              <span>Total</span>
              <strong>₹{totalAmount.toFixed(2)}</strong>
            </div>

            <h3>
              <MapPin size={17} /> Delivery Address
            </h3>

            <div className="checkout-address-grid">
              <div className="checkout-field">
                <input
                  name="full_name"
                  value={address.full_name}
                  onChange={updateAddress}
                  placeholder="Full name"
                  aria-invalid={Boolean(errors.full_name)}
                />
                {errors.full_name && (
                  <small className="field-error">
                    {errors.full_name}
                  </small>
                )}
              </div>

              <div className="checkout-field">
                <input
                  type="tel"
                  name="phone"
                  value={address.phone}
                  onChange={updateAddress}
                  placeholder="10-digit phone"
                  maxLength={10}
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby="phone-error"
                />
                {errors.phone && (
                  <small
                    id="phone-error"
                    className="field-error"
                  >
                    {errors.phone}
                  </small>
                )}
              </div>

              <div className="checkout-field">
                <input
                  name="address"
                  value={address.address}
                  onChange={updateAddress}
                  placeholder="House / street / area"
                  aria-invalid={Boolean(errors.address)}
                />
                {errors.address && (
                  <small className="field-error">
                    {errors.address}
                  </small>
                )}
              </div>

              <div className="checkout-field">
                <input
                  name="city"
                  value={address.city}
                  onChange={updateAddress}
                  placeholder="City"
                  aria-invalid={Boolean(errors.city)}
                />
                {errors.city && (
                  <small className="field-error">
                    {errors.city}
                  </small>
                )}
              </div>

              <div className="checkout-field">
                <input
                  name="state"
                  value={address.state}
                  onChange={updateAddress}
                  placeholder="State"
                  aria-invalid={Boolean(errors.state)}
                />
                {errors.state && (
                  <small className="field-error">
                    {errors.state}
                  </small>
                )}
              </div>

              <div className="checkout-field">
                <input
                  type="text"
                  name="pincode"
                  value={address.pincode}
                  onChange={updateAddress}
                  placeholder="6-digit PIN code"
                  maxLength={6}
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.pincode)}
                  aria-describedby="pincode-error"
                />
                {errors.pincode && (
                  <small
                    id="pincode-error"
                    className="field-error"
                  >
                    {errors.pincode}
                  </small>
                )}
              </div>
            </div>

            <label className="checkout-label">
              Payment Method
            </label>

            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="COD">Cash on Delivery</option>
              <option value="CARD">Card</option>
            </select>

            <label className="checkout-label">
              Delivery Slot
            </label>

            <select
              value={deliverySlot}
              onChange={(e) => setDeliverySlot(e.target.value)}
            >
              <option value="MORNING">
                Morning (7 AM–10 AM)
              </option>
              <option value="AFTERNOON">
                Afternoon (12 PM–3 PM)
              </option>
              <option value="EVENING">
                Evening (5 PM–8 PM)
              </option>
            </select>

            <button
              className="checkout-button"
              type="submit"
              disabled={isPlacingOrder}
            >
              {isPlacingOrder
                ? "Placing Order..."
                : "Place Order"}
            </button>

            <p className="checkout-note">
              Your total is calculated securely from the products
              in your cart.
            </p>
          </form>
        </div>
      )}
    </div>
  );
}

export default Cart;
