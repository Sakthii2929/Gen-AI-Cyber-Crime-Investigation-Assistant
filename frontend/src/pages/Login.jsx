
import { useState } from "react";
import API_BASE_URL, { saveAuthSession } from "../services/api";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error("Invalid email or password.");
      }

      saveAuthSession(data);
      onLogin(data.user);

    } catch (err) {
      setError(
        err.message === "Invalid email or password."
          ? "Invalid email or password."
          : "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleLogin} style={styles.form}>

        <h1 style={styles.title}>
          Cyber Crime Investigation Assistant
        </h1>

        <p style={styles.subtitle}>
          Investigator Login
        </p>

        {error && <p style={styles.error}>{error}</p>}

        <label style={styles.label}>
          Email Address
        </label>

        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Enter your email"
          required
          style={styles.input}
        />

        <label style={styles.label}>
          Password
        </label>

        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter your password"
          required
          style={styles.input}
        />

        <button
          type="submit"
          disabled={loading}
          style={styles.button}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

      </form>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#0f172a",
    padding: "20px",
  },
  form: {
    width: "100%",
    maxWidth: "420px",
    padding: "35px",
    background: "#1e293b",
    borderRadius: "12px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
  },
  title: {
    color: "#ffffff",
    fontSize: "24px",
    textAlign: "center",
  },
  subtitle: {
    color: "#94a3b8",
    textAlign: "center",
    marginBottom: "25px",
  },
  label: {
    display: "block",
    color: "#e2e8f0",
    marginBottom: "8px",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    marginBottom: "20px",
    borderRadius: "6px",
    border: "1px solid #475569",
    background: "#0f172a",
    color: "#ffffff",
  },
  button: {
    width: "100%",
    padding: "12px",
    border: "none",
    borderRadius: "6px",
    background: "#2563eb",
    color: "#ffffff",
    fontWeight: "bold",
    cursor: "pointer",
  },
  error: {
    color: "#f87171",
    textAlign: "center",
  },
};

export default Login;
