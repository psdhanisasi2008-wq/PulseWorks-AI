
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function RegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [registerError, setRegisterError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = (event) => {
    event.preventDefault();

    setPasswordError("");
    setRegisterError("");

    if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    fetch("https://pulseworks-ai-obv7.onrender.com/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name.trim(),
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
          setRegisterError(data.message || "Registration failed.");
          return;
        }

        alert("Registration successful. Please log in.");
        navigate("/login");
      })
      .catch(() => {
        setLoading(false);
        setRegisterError("Unable to connect to the server. Please try again.");
      });
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-heading">
          <h2>Create Account</h2>
          <p className="login-tag">Create your workspace account</p>
        </div>

        <form onSubmit={handleRegister}>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter your name"
            required
          />

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setPasswordError("");
              setRegisterError("");
            }}
            placeholder="Enter your password"
            required
          />

          {passwordError && (
            <p className="form-error">{passwordError}</p>
          )}

          {registerError && (
            <p className="form-error">{registerError}</p>
          )}

          <button
            type="submit"
            className="primary-button login-button"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <div className="login-footer">
          <p>
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
