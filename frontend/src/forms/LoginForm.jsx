
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function LoginForm() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    fetch("https://pulseworks-ai-obv7.onrender.com/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    })
      .then((response) =>
        response.json().then((data) => {
          if (!response.ok) {
            throw new Error(data.message || "Login failed");
          }
          return data;
        })
      )
      .then((data) => {
        localStorage.setItem("pulseworks-token", data.token);
        localStorage.setItem("pulseworks-user", JSON.stringify(data.user));

        setIsError(false);
        setMessage("Login successful!");

        navigate("/tasks");
      })
      .catch((error) => {
        setIsError(true);
        setMessage(error.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <label>
        Email
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter your email"
          required
        />
      </label>

      <label>
        Password
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          required
        />
      </label>

      <button type="submit" disabled={loading}>
        {loading ? "Logging in..." : "Login"}
      </button>

      {message && (
        <p className={isError ? "form-error" : "form-success"}>
          {message}
        </p>
      )}
    </form>
  );
}

export default LoginForm;
