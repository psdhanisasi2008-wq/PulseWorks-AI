
import { useState } from "react";

function RegisterForm() {
  const [formData, setFormData] = useState({
    name: "",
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

    fetch("https://pulseworks-ai-obv7.onrender.com/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    })
      .then((response) =>
        response.json().then((data) => {
          if (!response.ok) {
            throw new Error(data.message || "Registration failed");
          }
          return data;
        })
      )
      .then(() => {
        setIsError(false);
        setMessage("Registration successful! You can now log in.");
        setFormData({ name: "", email: "", password: "" });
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
        Name
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter your name"
          required
        />
      </label>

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
          placeholder="Create a password"
          required
        />
      </label>

      <button type="submit" disabled={loading}>
        {loading ? "Registering..." : "Register"}
      </button>

      {message && (
        <p className={isError ? "form-error" : "form-success"}>
          {message}
        </p>
      )}
    </form>
  );
}

export default RegisterForm;
