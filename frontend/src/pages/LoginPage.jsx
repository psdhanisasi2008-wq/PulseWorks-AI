
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import socket from "../socket";

function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (event) => {
    event.preventDefault();

    setEmailError("");
    setPasswordError("");

    if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    fetch("https://pulseworks-ai-obv7.onrender.com/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        password,
      }),
    })
      .then((response) =>
        response.json().then((data) => ({
          ok: response.ok,
          data,
        }))
      )
      .then(({ ok, data }) => {
        setLoading(false);

        if (!ok) {
          setEmailError(data.message || "Invalid email or password.");
          return;
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("isLoggedIn", "true");

        // Connect Socket.IO
        socket.auth = {
          token: data.token,
        };

        socket.connect();

        navigate("/tasks");
      })
      .catch(() => {
        setLoading(false);
        setEmailError("Unable to connect to the server. Please try again.");
      });
  };

  return (
    <div className="login-page">
      <div className="login-brand">
        <h1>PulseWorks AI</h1>
      </div>

      <div className="login-card">
        <div className="login-heading">
          <h2>Welcome Back</h2>
          <p className="login-tag">Sign in to your workspace</p>
        </div>

        <form onSubmit={handleLogin}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setEmailError("");
            }}
            placeholder="Enter your email"
            required
          />

          {emailError && (
            <p className="form-error">{emailError}</p>
          )}

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setPasswordError("");
            }}
            placeholder="Enter your password"
            required
          />

          {passwordError && (
            <p className="form-error">{passwordError}</p>
          )}

          <button
            type="submit"
            className="primary-button login-button"
            disabled={loading}
          >
            {loading ? "Logging In..." : "Login"}
          </button>
        </form>

        <div className="login-footer">
          <p>
            Don't have an account? <Link to="/register">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
