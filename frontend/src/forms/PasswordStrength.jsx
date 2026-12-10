function PasswordStrength({ password }) {
  function getStrength(value) {
    let score = 0;

    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    return score;
  }

  const strength = getStrength(password);
  const labels = ["Enter a password", "Weak", "Fair", "Good", "Strong"];

  return (
    <p className="password-strength">
      Password strength: {password ? labels[strength] : labels[0]}
    </p>
  );
}

export default PasswordStrength;