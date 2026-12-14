
import { useEffect, useState } from "react";
import { apiFetch } from "./api";
import { Star, Send, Trash2, Edit, X } from "lucide-react";


function ProductReviews({
  product,
  accessToken,
  authorizedRequest,
  onClose,
  onReviewChange,
}) {
  const [reviews, setReviews] = useState([]);
  const [userId, setUserId] = useState(null);
  const [userRole, setUserRole] = useState(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editingReview, setEditingReview] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const loadReviews = async () => {
    try {
      const response = await apiFetch(
        `/api/products/${product.id}/reviews/`
      );

      if (!response.ok) {
        throw new Error("Could not load reviews.");
      }

      const data = await response.json();
      setReviews(data);

      return data;
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadReviews();
  }, [product.id]);

  // Load logged-in user's profile and role
  useEffect(() => {
    if (!accessToken) {
      setUserId(null);
      setUserRole(null);
      setEditingReview(null);
      return;
    }

    const loadProfile = async () => {
      try {
        const response = await authorizedRequest(
          `/api/users/profile/`,
          { method: "GET" }
        );

        if (!response.ok) return;

        const profile = await response.json();

        setUserId(profile.id);
        setUserRole(profile.role);
      } catch (error) {
        console.error("Could not load user profile:", error);
      }
    };

    loadProfile();
  }, [accessToken]);

  const notifyReviewChange = (updatedReviews) => {
    if (!updatedReviews || !onReviewChange) return;

    const averageRating =
      updatedReviews.length > 0
        ? updatedReviews.reduce(
            (total, review) => total + Number(review.rating),
            0
          ) / updatedReviews.length
        : 0;

    onReviewChange(product.id, {
      averageRating: Number(averageRating.toFixed(1)),
      reviewCount: updatedReviews.length,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!accessToken || userRole !== "customer") {
      setMessage("Only logged-in customers can submit reviews.");
      setIsError(true);
      return;
    }

    if (!comment.trim()) {
      setMessage("Please enter a comment.");
      setIsError(true);
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const isEditing = editingReview !== null;

      const url = isEditing
        ? `/api/products/reviews/${editingReview.id}/`
        : `/api/products/${product.id}/reviews/`;

      const response = await authorizedRequest(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rating: Number(rating),
          comment: comment.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error ||
            data.detail ||
            Object.values(data).flat().join(" ") ||
            "Could not submit your review."
        );
      }

      setMessage(
        isEditing
          ? "Review updated successfully!"
          : "Review submitted successfully!"
      );

      setIsError(false);
      setComment("");
      setRating(5);
      setEditingReview(null);

      const updatedReviews = await loadReviews();
      notifyReviewChange(updatedReviews);
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (review) => {
    setEditingReview(review);
    setRating(review.rating);
    setComment(review.comment);
    setMessage("");
  };

  const handleDelete = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      const response = await authorizedRequest(
        `/api/products/reviews/${reviewId}/`,
        { method: "DELETE" }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Could not delete review.");
      }

      setMessage("Review deleted successfully!");
      setIsError(false);

      const updatedReviews = await loadReviews();
      notifyReviewChange(updatedReviews);
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
    }
  };

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  const styles = {
    container: {
      marginTop: "24px",
      padding: "24px",
      background: "#ffffff",
      borderRadius: "16px",
      boxShadow: "0 5px 25px rgba(0,0,0,0.07)",
    },
    heading: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "12px",
      marginBottom: "20px",
    },
    close: {
      border: "none",
      background: "#f1f5f1",
      borderRadius: "8px",
      padding: "8px",
      cursor: "pointer",
    },
    rating: {
      color: "#e5a000",
      display: "flex",
      alignItems: "center",
      gap: "5px",
      fontWeight: 700,
    },
    form: {
      padding: "18px",
      background: "#f6faf4",
      borderRadius: "12px",
      marginBottom: "24px",
    },
    textarea: {
      width: "100%",
      minHeight: "90px",
      padding: "12px",
      border: "1px solid #dce5d9",
      borderRadius: "8px",
      resize: "vertical",
      font: "inherit",
      boxSizing: "border-box",
      marginTop: "12px",
    },
    button: {
      border: "none",
      background: "#247447",
      color: "white",
      padding: "10px 16px",
      borderRadius: "8px",
      cursor: "pointer",
      marginTop: "12px",
      display: "inline-flex",
      alignItems: "center",
      gap: "7px",
    },
    review: {
      padding: "16px 0",
      borderBottom: "1px solid #eeeeee",
    },
    smallButton: {
      border: "none",
      background: "#f1f5f1",
      padding: "7px 10px",
      borderRadius: "7px",
      cursor: "pointer",
      marginRight: "8px",
    },
  };

  return (
    <section style={styles.container}>
      <div style={styles.heading}>
        <div>
          <h2 style={{ margin: 0 }}>Customer Reviews</h2>

          <div style={styles.rating}>
            <Star size={18} fill="#e5a000" />
            {averageRating} / 5

            <span style={{ color: "#777", fontWeight: 400 }}>
              ({reviews.length} reviews)
            </span>
          </div>
        </div>

        <button
          style={styles.close}
          onClick={onClose}
          aria-label="Close reviews"
        >
          <X size={20} />
        </button>
      </div>

      {message && (
        <p
          role="status"
          style={{
            color: isError ? "#c0392b" : "#247447",
            fontWeight: 600,
          }}
        >
          {message}
        </p>
      )}

      {/* Only customers see the review form */}
      {accessToken && userRole === "customer" && (
        <form style={styles.form} onSubmit={handleSubmit}>
          <h3 style={{ marginTop: 0 }}>
            {editingReview ? "Edit Your Review" : "Write a Review"}
          </h3>

          <label htmlFor="review-rating">Your Rating</label>

          <div style={{ display: "flex", gap: "6px", marginTop: "8px" }}>
            {[1, 2, 3, 4, 5].map((number) => (
              <button
                key={number}
                type="button"
                onClick={() => setRating(number)}
                aria-label={`${number} stars`}
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  color: number <= rating ? "#e5a000" : "#cccccc",
                  padding: 0,
                }}
              >
                <Star
                  size={27}
                  fill={number <= rating ? "#e5a000" : "none"}
                />
              </button>
            ))}
          </div>

          <textarea
            style={styles.textarea}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Share your experience with this product..."
            maxLength={1000}
          />

          <button
            style={styles.button}
            type="submit"
            disabled={submitting}
          >
            <Send size={16} />

            {submitting
              ? "Saving..."
              : editingReview
                ? "Update Review"
                : "Submit Review"}
          </button>

          {editingReview && (
            <button
              type="button"
              style={{ ...styles.smallButton, marginLeft: "8px" }}
              onClick={() => {
                setEditingReview(null);
                setRating(5);
                setComment("");
              }}
            >
              Cancel Edit
            </button>
          )}
        </form>
      )}

      <h3>What customers say</h3>

      {loading ? (
        <p>Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p>No reviews yet. Be the first to review this product!</p>
      ) : (
        reviews.map((review) => (
          <article key={review.id} style={styles.review}>
            <strong>{review.username}</strong>

            <div style={styles.rating}>
              {Array.from({ length: 5 }, (_, index) => (
                <Star
                  key={index}
                  size={15}
                  fill={
                    index < review.rating ? "#e5a000" : "none"
                  }
                />
              ))}

              <span style={{ color: "#777", fontWeight: 400 }}>
                {review.rating}/5
              </span>
            </div>

            <p>{review.comment}</p>

            <small style={{ color: "#888" }}>
              {new Date(review.created_at).toLocaleDateString()}
            </small>

            {userRole === "customer" && userId === review.user && (
              <div style={{ marginTop: "12px" }}>
                <button
                  style={styles.smallButton}
                  onClick={() => handleEdit(review)}
                >
                  <Edit size={14} /> Edit
                </button>

                <button
                  style={{
                    ...styles.smallButton,
                    color: "#c0392b",
                  }}
                  onClick={() => handleDelete(review.id)}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            )}
          </article>
        ))
      )}
    </section>
  );
}

export default ProductReviews;
