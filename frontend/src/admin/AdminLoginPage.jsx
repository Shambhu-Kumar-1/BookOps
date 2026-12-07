import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminLogin } from "../api/admin";
import logo from "../assets/logo.png";
import { adminLoginPageStyles as s } from "../assets/dummyStyles";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setloading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setloading(true);
    setMessage("");

    try {
      const { data } = await adminLogin(form);
      if (data.token) {
        localStorage.setItem("adminToken", data.token);
      }
      navigate("/admin/dashboard");
    } catch (error) {
      setMessage(error.response?.data?.message || "Admin Login Failed");
    } finally {
      setloading(false);
    }
  };

  return (
    <div className={s.pageContainer}>
      <div className={s.card}>
        {/* left decorative Panel */}
        <div className={s.leftPanel}>
          <div className={s.leftContent}>
            <p className={s.leftEyebrow}>system Access</p>
            <div className={s.leftLogoRow}>
              <img src={logo} className={s.leftLogoImg} />
            </div>
            <h1 className={s.leftHeading}>
              BookOps
              <br />
              <span className={s.leftHeadingAccent}>Admin</span>
            </h1>
            <p className={s.leftDescription}>
              Money movement, user Overview, and payout Request. Monitor the
              platform from one desk.
            </p>
          </div>
        </div>
        {/*  Right form Panel */}

        <div className={s.rightPanel}>
          <h2 className={s.formTitle}>Admin Login</h2>
          <p className={s.formSubtitle}>
            Enter your Credential to access the dashboard
          </p>
          {message && <div className={s.messageBox}>{message}</div>}
          <form onSubmit={handleSubmit} className={s.form}>
            <div>
              <label className={s.inputLabel}>Email address </label>
              <input
                type="email"
                value={form.email}
                onChange={(event) => {
                  setForm((prev) => ({ ...prev, email: event.target.value }));
                }}
                className={s.textInput}
                placeholder="Enter Admin email"
                required
              />
              <div>
                <label className={s.inputLabel}>password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) => {
                    setForm((prev) => ({
                      ...prev,
                      password: event.target.value,
                    }));
                  }}
                  className={s.textInput}
                  placeholder="********"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={s.submitButton}
              >
                {loading ? "Authentication..." : "secure Login"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
