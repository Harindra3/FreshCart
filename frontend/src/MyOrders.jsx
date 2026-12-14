
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Package,
  Clock,
  MapPin,
  ShoppingBag,
  RefreshCw,
  XCircle,
  CheckCircle2,
  Circle,
  Truck,
  Store,
  User,
} from "lucide-react";

import "./MyOrders.css";

const trackingSteps = [
  {
    status: "placed",
    title: "Order Placed",
    description: "Your order has been received.",
    icon: ShoppingBag,
  },
  {
    status: "shipped",
    title: "Order Confirmed",
    description: "The vendor has confirmed your order.",
    icon: CheckCircle2,
  },
  {
    status: "delivered",
    title: "Delivered",
    description: "Your order has been delivered.",
    icon: Truck,
  },
];

function MyOrders({
  accessToken,
  authorizedRequest,
  onContinueShopping,
}) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await authorizedRequest(
        `/api/orders/history/`,
        {
          method: "GET",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "Unable to load orders."
        );
      }

      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const cancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel Order #${orderId}?`
    );

    if (!confirmed) return;

    try {
      setCancellingOrderId(orderId);
      setActionMessage("");
      setActionError("");

      const response = await authorizedRequest(
        `/api/orders/${orderId}/cancel/`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.error ||
          "Unable to cancel this order."
        );
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId ? data.order : order
        )
      );

      setActionMessage(`Order #${orderId} cancelled successfully.`);
    } catch (err) {
      setActionError(
        err.message || "Something went wrong while cancelling."
      );
    } finally {
      setCancellingOrderId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTrackingIndex = (status) => {
    return trackingSteps.findIndex(
      (step) => step.status === status
    );
  };

  const renderTracking = (status) => {
    if (status === "cancelled") {
      return (
        <div className="tracking-cancelled">
          <XCircle size={23} />
          <div>
            <strong>Order Cancelled</strong>
            <p>This order has been cancelled.</p>
          </div>
        </div>
      );
    }

    const currentIndex = getTrackingIndex(status);

    return (
      <div className="order-tracking">
        <h4>Order Tracking</h4>

        <div className="tracking-timeline">
          {trackingSteps.map((step, index) => {
            const StepIcon = step.icon;
            const completed = index <= currentIndex;
            const current = index === currentIndex;

            return (
              <div
                className={`tracking-step ${
                  completed ? "completed" : ""
                } ${current ? "current" : ""}`}
                key={step.status}
              >
                <div className="tracking-icon">
                  {completed ? (
                    <StepIcon size={19} />
                  ) : (
                    <Circle size={19} />
                  )}
                </div>

                <div className="tracking-details">
                  <strong>{step.title}</strong>
                  <p>{step.description}</p>

                  {current && (
                    <span className="tracking-current-label">
                      Current Status
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="my-orders-page">
      <div className="my-orders-header">
        <button
          className="orders-back-button"
          onClick={onContinueShopping}
        >
          <ArrowLeft size={18} />
          Continue Shopping
        </button>

        <div>
          <h1>My Orders</h1>
          <p>Track and manage your FreshCart orders</p>
        </div>

        <button
          className="orders-refresh-button"
          onClick={loadOrders}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {actionMessage && (
        <div className="order-action-success">
          {actionMessage}
        </div>
      )}

      {actionError && (
        <div className="order-action-error">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="orders-message">
          <Package size={35} />
          <h3>Loading your orders...</h3>
        </div>
      ) : error ? (
        <div className="orders-message">
          <h3>Unable to load orders</h3>
          <p>{error}</p>
          <button onClick={loadOrders}>Try Again</button>
        </div>
      ) : orders.length === 0 ? (
        <div className="orders-empty">
          <ShoppingBag size={55} />
          <h2>No orders yet</h2>
          <p>Your placed orders will appear here.</p>
          <button onClick={onContinueShopping}>
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-card" key={order.id}>
              <div className="order-card-header">
                <div>
                  <span className="order-label">Order ID</span>
                  <h3>#{order.id}</h3>
                </div>

                <span
                  className={`order-status ${String(
                    order.status || ""
                  ).toLowerCase()}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="order-date">
                <Clock size={16} />
                {formatDate(order.created_at)}
              </div>

              {renderTracking(order.status)}

              <div className="order-products">
                <h4>Order Items</h4>

                {(order.items || []).map((item) => (
                  <div className="order-product" key={item.id}>
                    <div className="order-product-icon">
                      <Package size={21} />
                    </div>

                    <div className="order-product-details">
                      <h5>
                        {item.product_name || item.product_title}
                      </h5>

                      <p>Quantity: {item.quantity}</p>

                      <div className="product-shop-details">
                        <h6>
                          <Store size={15} />
                          Shop Details
                        </h6>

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
                    </div>

                    <strong>
                      ₹
                      {(
                        Number(item.price || 0) *
                        Number(item.quantity || 0)
                      ).toFixed(2)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="order-delivery">
                <MapPin size={17} />
                <div>
                  <span>Delivery Address</span>
                  <p>{order.delivery_address}</p>
                </div>
              </div>

              <div className="order-total">
                <span>Total Amount</span>
                <strong>
                  ₹{Number(order.total_amount || 0).toFixed(2)}
                </strong>
              </div>

              {order.can_cancel && (
                <div className="order-actions">
                  <button
                    className="cancel-order-button"
                    onClick={() => cancelOrder(order.id)}
                    disabled={cancellingOrderId !== null}
                  >
                    <XCircle size={17} />
                    {cancellingOrderId === order.id
                      ? "Cancelling..."
                      : "Cancel Order"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyOrders;
