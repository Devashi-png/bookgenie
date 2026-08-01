import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import "./App.css";

function ProtectedRoute({ children }) {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return null;
  return children;
}
  

function Navbar({ cart, showChat, setShowChat }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const isLoginPage = window.location.pathname === "/login";

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <nav className="navbar">
      <h2 onClick={() => navigate("/")} style={{ cursor: "pointer" }}>📚 BookGenie</h2>
      {!isLoginPage && (
        <div>
          <button className="toggle-btn" onClick={() => navigate("/cart")}>
            🛒 Cart ({cart.length})
          </button>
          <button className="toggle-btn"
            onClick={() => setShowChat(!showChat)}
            style={{ background: "#b45309" }}>
            🤖 AI Chat
          </button>
          {user ? (
            <>
              {user.email === "admin@bookgenie.com" && (
                <button className="toggle-btn"
                  onClick={() => navigate("/admin")}
                  style={{ background: "#92400e" }}>
                  👨‍💼 Admin
                </button>
              )}
              <button className="toggle-btn" onClick={() => navigate("/dashboard")}>
                Dashboard
              </button>
              <button className="toggle-btn"
                onClick={handleLogout}
                style={{ background: "#dc2626" }}>
                Logout 🚪
              </button>
            </>
          ) : (
            <button className="toggle-btn" onClick={() => navigate("/login")}>
              Login
            </button>
          )}
        </div>
      )}
    </nav>
  );
}


function Footer() {
  const user = JSON.parse(localStorage.getItem("user"));
  return (
    <footer className="footer">
      <h3>📚 BookGenie</h3>
      <p>Your one-stop destination for all books</p>
      <div style={{ marginTop: "10px" }}>
        <a href="/">Home</a>
        <a href="/dashboard">Books</a>
        {user ? (
          <a href="/dashboard">Dashboard</a>
        ) : (
          <a href="/login">Login</a>
        )}
      </div>
      <p style={{ marginTop: "15px", color: "#fde68a" }}>
        © 2026 BookGenie. Made with ❤️ by Devashi Mishra
      </p>
    </footer>
  );
}

function Home() {
  const [trendingBooks, setTrendingBooks] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("https://bookgenie-backend-v9ux.onrender.com/trending")
      .then((res) => res.json())
      .then((data) => setTrendingBooks(data));
  }, []);

  return (
    <div>
      <div className="hero">
        <h1>Find Your Next Favourite Book 📖</h1>
        <p>Explore thousands of books across all genres</p>
        
        <button className="hero-btn" onClick={() => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user) {
    navigate("/dashboard");
  } else {
    navigate("/login");
  }
}}>
  Get Started →
</button>
      </div>

      <div style={{ margin: "40px 0" }}>
        <h2 className="section-title">🔥 Trending Books</h2>
        <div className="book-container">
          {trendingBooks.map((book) => (
            <div className="book-card" key={book._id}>
              {book.image && (
                <img
                  src={book.image}
                  alt={book.title}
                  className="book-img"
                  onError={(e) => { e.target.style.display = "none"; }}
                />
              )}
              <h3>{book.title}</h3>
              <p>✍️ {book.author}</p>
              <p>🏷️ {book.genre}</p>
              <p className="book-price">₹{book.price}</p>
              <p className="book-rating">⭐ {book.rating}/5</p>
              <button className="btn" onClick={() => navigate("/login")}>
                Login to Buy 🛒
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ margin: "50px 0", textAlign: "center" }}>
        <h2 className="section-title">Why BookGenie? 📚</h2>
        <div style={{ display: "flex", justifyContent: "center", gap: "20px", flexWrap: "wrap", marginTop: "20px" }}>
          {[
            { icon: "🤖", title: "AI Recommendations", desc: "Get personalized book suggestions" },
            { icon: "📦", title: "Fast Delivery", desc: "Books at your doorstep quickly" },
            { icon: "💰", title: "Best Prices", desc: "Affordable prices guaranteed" },
            { icon: "⭐", title: "Trusted Reviews", desc: "Real reviews from readers" },
          ].map((item, i) => (
            <div key={i} style={{
              background: "#fffbeb",
              border: "1px solid #fcd34d",
              borderRadius: "16px",
              padding: "25px",
              width: "180px",
              boxShadow: "0 4px 15px rgba(146,64,14,0.1)"
            }}>
              <div style={{ fontSize: "32px" }}>{item.icon}</div>
              <h3 style={{ color: "#92400e", fontSize: "16px" }}>{item.title}</h3>
              <p style={{ color: "#78716c", fontSize: "13px" }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    setError("");
    if (!email || !password) { setError("Please fill all fields!"); return; }
    if (!isLogin && !name) { setError("Please enter your name!"); return; }

    setLoading(true);
    try {
      const url = isLogin
        ? "https://bookgenie-backend-v9ux.onrender.com/login"
         :"https://bookgenie-backend-v9ux.onrender.com/signup";

      const body = isLogin
        ? { email, password }
        : { name, email, password };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        setLoading(false);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/dashboard");

    } catch (err) {
      setError("Server error! Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="login-container">
      <h2>{isLogin ? "Welcome Back! 👋" : "Join BookGenie 📚"}</h2>

      {error && (
        <div style={{
          background: "#fee2e2",
          color: "#dc2626",
          padding: "10px 15px",
          borderRadius: "8px",
          marginBottom: "15px",
          fontSize: "14px"
        }}>
          ⚠️ {error}
        </div>
      )}

      {!isLogin && (
        <input
          className="input-field"
          type="text"
          placeholder="Your Name"
          onChange={(e) => setName(e.target.value)}
        />
      )}
      <input
        className="input-field"
        type="email"
        placeholder="Email Address"
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        className="input-field"
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button className="btn" onClick={handleSubmit} disabled={loading}>
        {loading ? "Please wait..." : isLogin ? "Login →" : "Sign Up →"}
      </button>

      <p style={{ marginTop: "15px", color: "#78716c", fontSize: "14px" }}>
        {isLogin ? "New here? " : "Already have account? "}
        <span
          onClick={() => { setIsLogin(!isLogin); setError(""); }}
          style={{ color: "#92400e", cursor: "pointer", fontWeight: "bold" }}
        >
          {isLogin ? "Sign Up" : "Login"}
        </span>
      </p>
    </div>
  );
}

function CheckoutPage({ cart, totalPrice, setCart }) {
  const navigate = useNavigate();
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [formData, setFormData] = useState({
    name: "", email: "", phone: "",
    address: "", city: "", pincode: "",
    payment: "cod"
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOrder = () => {
    if (!formData.name || !formData.email || !formData.phone ||
      !formData.address || !formData.city || !formData.pincode) {
      alert("Please fill all fields!");
      return;
    }
    setOrderPlaced(true);
    setCart([]);
  };

  if (orderPlaced) {
    return (
      <div style={{ textAlign: "center", padding: "80px 20px" }}>
        <div style={{ fontSize: "80px" }}>🎉</div>
        <h2 style={{ color: "#92400e", fontSize: "32px", marginTop: "20px" }}>
          Order Placed Successfully!
        </h2>
        <p style={{ color: "#78716c", fontSize: "16px", marginTop: "10px" }}>
          Thank you for shopping with BookGenie! 📚
        </p>
        <p style={{ color: "#78716c", fontSize: "14px" }}>
          Your books will be delivered within 3-5 business days.
        </p>
        <button className="btn" style={{ width: "220px", marginTop: "25px" }}
          onClick={() => navigate("/dashboard")}>
          Continue Shopping →
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "900px", margin: "40px auto", padding: "0 20px" }}>
      <h2 className="section-title">💳 Checkout</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }} className="checkout-grid">
        <div style={{
          background: "#fffbeb",
          borderRadius: "16px",
          border: "1px solid #fcd34d",
          padding: "25px"
        }}>
          <h3 style={{ color: "#92400e", marginTop: 0 }}>📦 Delivery Details</h3>

          <input className="input-field" type="text" name="name"
            placeholder="Full Name" onChange={handleChange} />
          <input className="input-field" type="email" name="email"
            placeholder="Email Address" onChange={handleChange} />
          <input className="input-field" type="tel" name="phone"
            placeholder="Phone Number" onChange={handleChange} />
          <input className="input-field" type="text" name="address"
            placeholder="Full Address" onChange={handleChange} />

          <div style={{ display: "flex", gap: "10px" }}>
            <input className="input-field" type="text" name="city"
              placeholder="City" onChange={handleChange} style={{ flex: 1 }} />
            <input className="input-field" type="text" name="pincode"
              placeholder="Pincode" onChange={handleChange} style={{ flex: 1 }} />
          </div>

          <h3 style={{ color: "#92400e", marginTop: "20px" }}>💰 Payment Method</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {[
              { value: "cod", label: "💵 Cash on Delivery" },
              { value: "upi", label: "📱 UPI Payment" },
              { value: "card", label: "💳 Credit/Debit Card" },
              { value: "netbanking", label: "🏦 Net Banking" },
            ].map((option) => (
              <label key={option.value} style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "12px 15px",
                background: formData.payment === option.value ? "#fef3c7" : "white",
                border: formData.payment === option.value ? "2px solid #d97706" : "1px solid #e5e7eb",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "14px",
                color: "#1c1917"
              }}>
                <input
                  type="radio"
                  name="payment"
                  value={option.value}
                  checked={formData.payment === option.value}
                  onChange={handleChange}
                />
                {option.label}
              </label>
            ))}
          </div>
        </div>

        <div>
          <div style={{
            background: "#fffbeb",
            borderRadius: "16px",
            border: "1px solid #fcd34d",
            padding: "25px",
            marginBottom: "20px"
          }}>
            <h3 style={{ color: "#92400e", marginTop: 0 }}>🛒 Order Summary</h3>
            {cart.map((item, i) => (
              <div key={i} style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "8px 0",
                borderBottom: "1px solid #fef3c7",
                fontSize: "14px"
              }}>
                <span style={{ color: "#1c1917" }}>{item.title}</span>
                <span style={{ color: "#92400e", fontWeight: "bold" }}>₹{item.price}</span>
              </div>
            ))}

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px" }}>
              <span style={{ color: "#78716c" }}>Delivery</span>
              <span style={{ color: "#16a34a", fontWeight: "bold" }}>FREE</span>
            </div>

            <div style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "2px solid #d97706",
              paddingTop: "12px",
              marginTop: "12px"
            }}>
              <span style={{ fontWeight: "bold", fontSize: "18px", color: "#92400e" }}>Total</span>
              <span style={{ fontWeight: "bold", fontSize: "20px", color: "#92400e" }}>₹{totalPrice}</span>
            </div>
          </div>

          <button className="btn"
            style={{ width: "100%", padding: "16px", fontSize: "18px" }}
            onClick={handleOrder}>
            Place Order 🎉
          </button>

          <button className="btn"
            style={{ width: "100%", padding: "12px", marginTop: "10px", background: "#78716c" }}
            onClick={() => navigate("/cart")}>
            ← Back to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

function CartPage({ cart, removeFromCart, totalPrice }) {
  const navigate = useNavigate();
  return (
    <div style={{ maxWidth: "700px", margin: "40px auto", padding: "0 20px" }}>
      <div style={{
        textAlign: "center",
        marginBottom: "30px",
        borderBottom: "2px solid #d97706",
        paddingBottom: "15px"
      }}>
        <h2 style={{ fontSize: "32px", color: "#92400e", margin: 0 }}>🛒 Your Cart</h2>
        <p style={{ color: "#78716c", marginTop: "6px" }}>{cart.length} item(s) in your cart</p>
      </div>

      {cart.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0" }}>
          <div style={{ fontSize: "60px" }}>📭</div>
          <h3 style={{ color: "#92400e", marginTop: "15px" }}>Your cart is empty!</h3>
          <p style={{ color: "#78716c" }}>Looks like you haven't added any books yet.</p>
          <button className="btn" style={{ width: "220px", marginTop: "20px" }}
            onClick={() => navigate("/dashboard")}>
            Browse Books →
          </button>
        </div>
      ) : (
        <>
          <div style={{
            background: "#fffbeb",
            borderRadius: "16px",
            border: "1px solid #fcd34d",
            overflow: "hidden",
            marginBottom: "20px"
          }}>
            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 120px 80px 40px",
              background: "#92400e",
              color: "#fef3c7",
              padding: "12px 20px",
              fontWeight: "bold",
              fontSize: "14px"
            }}>
              <span>Book</span>
              <span style={{ textAlign: "center" }}>Price</span>
              <span style={{ textAlign: "center" }}>Qty</span>
              <span></span>
            </div>

            {cart.map((item, index) => (
              <div key={index} style={{
                display: "grid",
                gridTemplateColumns: "1fr 120px 80px 40px",
                alignItems: "center",
                padding: "15px 20px",
                borderBottom: "1px solid #fef3c7",
                background: index % 2 === 0 ? "#fffbeb" : "#fefce8"
              }}>
                <div>
                  <p style={{ margin: 0, fontWeight: "bold", color: "#1c1917", fontSize: "15px" }}>
                    {item.title}
                  </p>
                  <p style={{ margin: 0, color: "#78716c", fontSize: "13px" }}>
                    ✍️ {item.author}
                  </p>
                </div>
                <p style={{ textAlign: "center", color: "#92400e", fontWeight: "bold", margin: 0 }}>
                  ₹{item.price}
                </p>
                <p style={{ textAlign: "center", color: "#78716c", margin: 0 }}>1</p>
                <button onClick={() => removeFromCart(index)} style={{
                  background: "none", border: "none", cursor: "pointer",
                  fontSize: "18px", color: "#dc2626"
                }}>✕</button>
              </div>
            ))}
          </div>

          <div style={{
            background: "#fffbeb",
            borderRadius: "16px",
            border: "1px solid #fcd34d",
            padding: "20px 25px",
            marginBottom: "20px"
          }}>
            <h3 style={{ color: "#92400e", marginTop: 0, marginBottom: "15px", fontSize: "18px" }}>
              Order Summary
            </h3>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <span style={{ color: "#78716c" }}>Subtotal ({cart.length} items)</span>
              <span style={{ color: "#1c1917" }}>₹{totalPrice}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <span style={{ color: "#78716c" }}>Delivery Charges</span>
              <span style={{ color: "#16a34a", fontWeight: "bold" }}>FREE</span>
            </div>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "2px solid #d97706",
              paddingTop: "12px",
              marginTop: "12px"
            }}>
              <span style={{ fontWeight: "bold", fontSize: "18px", color: "#92400e" }}>Total Amount</span>
              <span style={{ fontWeight: "bold", fontSize: "20px", color: "#92400e" }}>₹{totalPrice}</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <button className="btn" style={{ flex: 1, padding: "14px", fontSize: "16px" }}
              onClick={() => navigate("/checkout")}>
              Proceed to Checkout ✅
            </button>
            <button className="btn"
              style={{ flex: 1, padding: "14px", fontSize: "16px", background: "#78716c" }}
              onClick={() => navigate("/dashboard")}>
              ← Continue Shopping
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Dashboard({ cart, addToCart }) {
  const [books, setBooks] = useState([]);
  const [activeGenre, setActiveGenre] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedBook, setSelectedBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [userRating, setUserRating] = useState(0);
  const [userReview, setUserReview] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetch("https://bookgenie-backend-v9ux.onrender.com/books")
      .then((res) => res.json())
      .then((data) => setBooks(data));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (selectedBook) {
      fetch(`https://bookgenie-backend-v9ux.onrender.com/reviews/${selectedBook._id}`)
        .then((res) => res.json())
        .then((data) => setReviews(data));
    }
  }, [selectedBook]);

  const genres = ["All", "Fantasy", "Romantic", "Spiritual", "Krishna", "Srila Prabhupada", "Shiva", "Ganesha", "Finance", "Self Help", "Novel", "Psychology", "Mystery", "Indian", "Biography", "Science", "Classics"];

  const filteredBooks = books.filter((book) => {
    const matchGenre = activeGenre === "All" || book.genre === activeGenre;
    const matchSearch = book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase());
    return matchGenre && matchSearch;
  });

  if (selectedBook) {
    return (
      <div style={{ padding: "20px" }}>
        <button className="btn"
          style={{ width: "auto", margin: "20px", padding: "10px 20px" }}
          onClick={() => { setSelectedBook(null); setUserRating(0); setUserReview(""); setReviewError(""); setReviewSuccess(""); }}>
          ← Back
        </button>

        <div className="book-detail">
          {selectedBook.image && (
            <img
              src={selectedBook.image}
              alt={selectedBook.title}
              onError={(e) => { e.target.style.display = "none"; }}
            />
          )}
          <div className="book-detail-info">
            <h2>{selectedBook.title}</h2>
            <p>✍️ <strong>Author:</strong> {selectedBook.author}</p>
            <p>🏷️ <strong>Genre:</strong> {selectedBook.genre}</p>
            <p>⭐ <strong>Rating:</strong> {selectedBook.rating}/5</p>
            <p>📖 <strong>Description:</strong> {selectedBook.description}</p>
            <p className="book-price" style={{ fontSize: "24px", margin: "15px 0" }}>
              ₹{selectedBook.price}
            </p>
            <button className="btn" style={{ width: "200px" }}
              onClick={() => { addToCart(selectedBook); setSelectedBook(null); }}>
              Add to Cart 🛒
            </button>
          </div>
        </div>

        <div style={{ maxWidth: "800px", margin: "30px auto", borderTop: "2px solid #fcd34d", paddingTop: "20px" }}>
          <h3 style={{ color: "#92400e" }}>⭐ Rate & Review</h3>

          <div style={{ marginBottom: "10px" }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <span key={star} onClick={() => setUserRating(star)}
                style={{ fontSize: "30px", cursor: "pointer", color: star <= userRating ? "#d97706" : "#d1d5db" }}>
                ★
              </span>
            ))}
          </div>

          <textarea
            placeholder="Write your review..."
            value={userReview}
            onChange={(e) => setUserReview(e.target.value)}
            style={{
              width: "100%", padding: "10px", borderRadius: "8px",
              border: "2px solid #d97706", fontSize: "14px", minHeight: "80px",
              outline: "none", boxSizing: "border-box", fontFamily: "Georgia, serif"
            }}
          />

          {reviewError && <p style={{ color: "#dc2626", fontSize: "14px" }}>⚠️ {reviewError}</p>}
          {reviewSuccess && <p style={{ color: "#16a34a", fontSize: "14px" }}>✅ {reviewSuccess}</p>}

          <button className="btn" style={{ width: "200px", marginTop: "10px" }}
            onClick={async () => {
              setReviewError(""); setReviewSuccess("");
              if (!userRating) { setReviewError("Please select a rating!"); return; }
              if (!userReview.trim()) { setReviewError("Please write a review!"); return; }
              const token = localStorage.getItem("token");
              const res = await fetch("https://bookgenie-backend-v9ux.onrender.com/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json", "authorization": token },
                body: JSON.stringify({ bookId: selectedBook._id, rating: userRating, review: userReview })
              });
              const data = await res.json();
              if (!res.ok) {
                setReviewError(data.message);
              } else {
                setReviewSuccess("Review submitted successfully!");
                setUserRating(0); setUserReview("");
                fetch(`http://localhost:5000/reviews/${selectedBook._id}`)
                  .then((r) => r.json()).then((d) => setReviews(d));
              }
            }}>
            Submit Review ⭐
          </button>
        </div>

        <div style={{ maxWidth: "800px", margin: "25px auto" }}>
          <h3 style={{ color: "#92400e" }}>📝 User Reviews ({reviews.length})</h3>
          {reviews.length === 0 ? (
            <p style={{ color: "#78716c" }}>No reviews yet — be the first to review!</p>
          ) : (
            reviews.map((r, i) => (
              <div key={i} style={{
                background: "#fffbeb", border: "1px solid #fcd34d",
                borderRadius: "12px", padding: "15px", marginBottom: "10px"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ color: "#92400e" }}>👤 {r.userName}</strong>
                  <span style={{ color: "#d97706" }}>
                    {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}
                  </span>
                </div>
                <p style={{ color: "#1c1917", marginTop: "8px", fontSize: "14px" }}>{r.review}</p>
                <p style={{ color: "#78716c", fontSize: "12px", marginTop: "5px" }}>
                  {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-welcome">
        <h2>Welcome, {user?.name} 👋</h2>
        <p>Discover your next favourite book today!</p>
      </div>

      <input
        type="text"
        placeholder="🔍 Search by title or author..."
        className="search"
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="genre-filters">
        {genres.map((genre) => (
          <button
            key={genre}
            className={`genre-btn ${activeGenre === genre ? "active" : ""}`}
            onClick={() => setActiveGenre(genre)}
          >
            {genre}
          </button>
        ))}
      </div>

      <h2 className="section-title">
        {activeGenre === "All" ? "All Books" : `${activeGenre} Books`}
      </h2>

      <div className="book-container">
        {filteredBooks.map((book) => (
          <div className="book-card" key={book._id} onClick={() => setSelectedBook(book)}>
            {book.image && (
              <img
                src={book.image}
                alt={book.title}
                className="book-img"
                onError={(e) => { e.target.style.display = "none"; }}
              />
            )}
            <h3>{book.title}</h3>
            <p>✍️ {book.author}</p>
            <p>🏷️ {book.genre}</p>
            <p className="book-price">₹{book.price}</p>
            <p className="book-rating">⭐ {book.rating}/5</p>
            <button className="btn"
              onClick={(e) => { e.stopPropagation(); addToCart(book); }}>
              Add to Cart 🛒
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("stats");
  const [stats, setStats] = useState({});
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [newBook, setNewBook] = useState({
    title: "", author: "", genre: "", price: "", rating: "", image: "", description: ""
  });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user || user.email !== "admin@bookgenie.com") {
      navigate("/");
      return;
    }
    fetchStats();
    fetchBooks();
    fetchUsers();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchStats = async () => {
    const res = await fetch("https://bookgenie-backend-v9ux.onrender.com/admin/stats", {
      headers: { authorization: token }
    });
    const data = await res.json();
    setStats(data);
  };

  const fetchBooks = async () => {
    const res = await fetch("https://bookgenie-backend-v9ux.onrender.com/admin/books", {
      headers: { authorization: token }
    });
    const data = await res.json();
    setBooks(data);
  };

  const fetchUsers = async () => {
    const res = await fetch("https://bookgenie-backend-v9ux.onrender.com/admin/users", {
      headers: { authorization: token }
    });
    const data = await res.json();
    setUsers(data);
  };

  const handleAddBook = async () => {
    if (!newBook.title || !newBook.author || !newBook.genre || !newBook.price) {
      setMessage("❌ Please fill all required fields!");
      return;
    }
    const res = await fetch("https://bookgenie-backend-v9ux.onrender.com/admin/books", {
      method: "POST",
      headers: { "Content-Type": "application/json", authorization: token },
      body: JSON.stringify({ ...newBook, price: Number(newBook.price), rating: Number(newBook.rating) })
    });
    const data = await res.json();
    setMessage("✅ " + data.message);
    setNewBook({ title: "", author: "", genre: "", price: "", rating: "", image: "", description: "" });
    fetchBooks();
    fetchStats();
  };

  const handleDeleteBook = async (id) => {
    if (!window.confirm("Are you sure you want to delete this book?")) return;
    const res = await fetch(`https://bookgenie-backend-v9ux.onrender.com/admin/books/${id}`, {
      method: "DELETE",
      headers: { authorization: token }
    });
    const data = await res.json();
    setMessage("✅ " + data.message);
    fetchBooks();
    fetchStats();
  };

  const tabStyle = (tab) => ({
    padding: "10px 20px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: "14px",
    background: activeTab === tab ? "#92400e" : "white",
    color: activeTab === tab ? "white" : "#92400e",
    border: activeTab === tab ? "none" : "2px solid #d97706",
    transition: "0.3s"
  });

  return (
    <div style={{ padding: "20px", maxWidth: "1100px", margin: "0 auto" }}>
      <div style={{
        background: "linear-gradient(135deg, #92400e, #d97706)",
        borderRadius: "16px",
        padding: "25px 30px",
        marginBottom: "25px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <div>
          <h2 style={{ color: "#fef3c7", margin: 0, fontSize: "26px" }}>👨‍💼 Admin Dashboard</h2>
          <p style={{ color: "#fde68a", margin: "5px 0 0" }}>Welcome, Admin! Manage your BookGenie store.</p>
        </div>
        <button className="btn" style={{ width: "auto", padding: "10px 20px", background: "#dc2626" }}
          onClick={() => navigate("/")}>
          ← Back to Site
        </button>
      </div>

      {message && (
        <div style={{
          background: message.includes("✅") ? "#dcfce7" : "#fee2e2",
          color: message.includes("✅") ? "#16a34a" : "#dc2626",
          padding: "12px 20px",
          borderRadius: "8px",
          marginBottom: "20px",
          fontSize: "14px",
          fontWeight: "bold"
        }}>
          {message}
        </div>
      )}

      <div style={{ display: "flex", gap: "10px", marginBottom: "25px", flexWrap: "wrap" }}>
        <button style={tabStyle("stats")} onClick={() => setActiveTab("stats")}>📊 Stats</button>
        <button style={tabStyle("books")} onClick={() => setActiveTab("books")}>📚 Books</button>
        <button style={tabStyle("addbook")} onClick={() => setActiveTab("addbook")}>➕ Add Book</button>
        <button style={tabStyle("users")} onClick={() => setActiveTab("users")}>👥 Users</button>
      </div>

      {activeTab === "stats" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px" }}>
          {[
            { icon: "📚", label: "Total Books", value: stats.totalBooks },
            { icon: "👥", label: "Total Users", value: stats.totalUsers },
            { icon: "⭐", label: "Total Reviews", value: stats.totalReviews },
          ].map((stat, i) => (
            <div key={i} style={{
              background: "#fffbeb",
              border: "1px solid #fcd34d",
              borderRadius: "16px",
              padding: "30px",
              textAlign: "center",
              boxShadow: "0 4px 15px rgba(146,64,14,0.1)"
            }}>
              <div style={{ fontSize: "48px" }}>{stat.icon}</div>
              <h2 style={{ color: "#92400e", fontSize: "42px", margin: "10px 0" }}>{stat.value}</h2>
              <p style={{ color: "#78716c", margin: 0, fontSize: "16px" }}>{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "books" && (
        <div style={{
          background: "#fffbeb",
          borderRadius: "16px",
          border: "1px solid #fcd34d",
          overflow: "hidden"
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr 1fr 1fr 80px",
            background: "#92400e",
            color: "#fef3c7",
            padding: "12px 20px",
            fontWeight: "bold",
            fontSize: "14px"
          }}>
            <span>Title</span>
            <span>Author</span>
            <span>Genre</span>
            <span>Price</span>
            <span>Action</span>
          </div>
          {books.map((book, i) => (
            <div key={i} style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr 80px",
              alignItems: "center",
              padding: "12px 20px",
              borderBottom: "1px solid #fef3c7",
              background: i % 2 === 0 ? "#fffbeb" : "#fefce8",
              fontSize: "14px"
            }}>
              <span style={{ color: "#1c1917", fontWeight: "bold" }}>{book.title}</span>
              <span style={{ color: "#78716c" }}>{book.author}</span>
              <span style={{ color: "#78716c" }}>{book.genre}</span>
              <span style={{ color: "#92400e", fontWeight: "bold" }}>₹{book.price}</span>
              <button onClick={() => handleDeleteBook(book._id)} style={{
                background: "#dc2626", color: "white", border: "none",
                borderRadius: "6px", padding: "6px 10px", cursor: "pointer", fontSize: "12px"
              }}>
                🗑️ Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === "addbook" && (
        <div style={{
          background: "#fffbeb",
          borderRadius: "16px",
          border: "1px solid #fcd34d",
          padding: "25px",
          maxWidth: "600px"
        }}>
          <h3 style={{ color: "#92400e", marginTop: 0 }}>➕ Add New Book</h3>
          {["title", "author", "genre", "price", "rating", "image"].map((field) => (
            <input
              key={field}
              className="input-field"
              type={field === "price" || field === "rating" ? "number" : "text"}
              placeholder={field.charAt(0).toUpperCase() + field.slice(1) + (["title", "author", "genre", "price"].includes(field) ? " *" : "")}
              value={newBook[field]}
              onChange={(e) => setNewBook({ ...newBook, [field]: e.target.value })}
            />
          ))}
          <textarea
            placeholder="Description"
            value={newBook.description}
            onChange={(e) => setNewBook({ ...newBook, description: e.target.value })}
            style={{
              width: "100%", padding: "10px", borderRadius: "8px",
              border: "2px solid #d97706", fontSize: "14px", minHeight: "80px",
              outline: "none", boxSizing: "border-box", fontFamily: "Georgia, serif",
              marginBottom: "15px"
            }}
          />
          <button className="btn" onClick={handleAddBook}>
            ➕ Add Book
          </button>
        </div>
      )}

      {activeTab === "users" && (
        <div style={{
          background: "#fffbeb",
          borderRadius: "16px",
          border: "1px solid #fcd34d",
          overflow: "hidden"
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 2fr 1fr",
            background: "#92400e",
            color: "#fef3c7",
            padding: "12px 20px",
            fontWeight: "bold",
            fontSize: "14px"
          }}>
            <span>Name</span>
            <span>Email</span>
            <span>Joined</span>
          </div>
          {users.map((user, i) => (
            <div key={i} style={{
              display: "grid",
              gridTemplateColumns: "1fr 2fr 1fr",
              alignItems: "center",
              padding: "12px 20px",
              borderBottom: "1px solid #fef3c7",
              background: i % 2 === 0 ? "#fffbeb" : "#fefce8",
              fontSize: "14px"
            }}>
              <span style={{ color: "#1c1917", fontWeight: "bold" }}>👤 {user.name}</span>
              <span style={{ color: "#78716c" }}>{user.email}</span>
              <span style={{ color: "#78716c" }}>
                {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ChatBot({ showChat, setShowChat }) {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hi! I'm BookGenie AI 🤖 Tell me your interests and I'll suggest books!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { role: "user", text: input };
    setMessages([...messages, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("https://bookgenie-backend-v9ux.onrender.com/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: "assistant", text: data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "assistant", text: "Sorry, something went wrong!" }]);
    }
    setLoading(false);
  };

  if (!showChat) return null;

  return (
    <div style={{
      position: "fixed", bottom: "20px", right: "20px", width: "350px",
      background: "white", borderRadius: "16px",
      boxShadow: "0 8px 30px rgba(146,64,14,0.3)",
      border: "2px solid #d97706", zIndex: 1000, overflow: "hidden"
    }}>
      <div style={{
        background: "#92400e", padding: "15px 20px",
        display: "flex", justifyContent: "space-between", alignItems: "center"
      }}>
        <div>
          <h3 style={{ color: "#fef3c7", margin: 0, fontSize: "16px" }}>🤖 BookGenie AI</h3>
          <p style={{ color: "#fde68a", margin: 0, fontSize: "12px" }}>Ask me for book recommendations!</p>
        </div>
        <button onClick={() => setShowChat(false)} style={{
          background: "none", border: "none", color: "white", fontSize: "20px", cursor: "pointer"
        }}>✕</button>
      </div>

      <div style={{ height: "300px", overflowY: "auto", padding: "15px", background: "#fef9ee" }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            display: "flex",
            justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
            marginBottom: "10px"
          }}>
            <div style={{
              maxWidth: "80%", padding: "10px 14px",
              borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
              background: msg.role === "user" ? "#92400e" : "white",
              color: msg.role === "user" ? "white" : "#1c1917",
              fontSize: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              border: msg.role === "assistant" ? "1px solid #fcd34d" : "none"
            }}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ textAlign: "left" }}>
            <div style={{
              display: "inline-block", padding: "10px 14px", background: "white",
              borderRadius: "16px 16px 16px 4px", border: "1px solid #fcd34d",
              fontSize: "14px", color: "#78716c"
            }}>
              Thinking... 💭
            </div>
          </div>
        )}
      </div>

      <div style={{
        padding: "12px", background: "white",
        borderTop: "1px solid #fcd34d", display: "flex", gap: "8px"
      }}>
        <input
          type="text" value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Ask me anything..."
          style={{
            flex: 1, padding: "8px 12px", borderRadius: "8px",
            border: "2px solid #d97706", outline: "none", fontSize: "14px"
          }}
        />
        <button onClick={sendMessage} style={{
          background: "#d97706", color: "white", border: "none",
          borderRadius: "8px", padding: "8px 14px", cursor: "pointer", fontSize: "18px"
        }}>➤</button>
      </div>
    </div>
  );
}

function AppContent() {
  const [cart, setCart] = useState([]);
  const [showChat, setShowChat] = useState(false);

  const addToCart = (book) => setCart([...cart, book]);
  const removeFromCart = (index) => setCart(cart.filter((_, i) => i !== index));
  const totalPrice = cart.reduce((sum, book) => sum + (book.price || 0), 0);

  return (
    <div className="App">
      <Navbar cart={cart} showChat={showChat} setShowChat={setShowChat} />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard cart={cart} addToCart={addToCart} />
          </ProtectedRoute>
        } />
        <Route path="/cart" element={
          <CartPage cart={cart} removeFromCart={removeFromCart} totalPrice={totalPrice} />
        } />
        <Route path="/checkout" element={
          <ProtectedRoute>
            <CheckoutPage cart={cart} totalPrice={totalPrice} setCart={setCart} />
          </ProtectedRoute>
        } />
      </Routes>

      <ChatBot showChat={showChat} setShowChat={setShowChat} />
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
