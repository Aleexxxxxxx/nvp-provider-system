"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
  UserRound,
  Wifi,
} from "lucide-react";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import "@/styles/admin-login.css";

type LoginResponse = {
  success?: boolean;
  message?: string;
};

export default function AdminLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const formData = new FormData(event.currentTarget);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: formData.get("username"),
          password: formData.get("password"),
        }),
      });

      const responseText = await response.text();

      let data: LoginResponse = {
        success: false,
        message: "The server returned an invalid response.",
      };

      if (responseText) {
        data = JSON.parse(responseText) as LoginResponse;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to sign in.");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to sign in."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-orb admin-login-orb-one" />
      <div className="admin-login-orb admin-login-orb-two" />
      <div className="admin-login-orb admin-login-orb-three" />

      <div className="admin-login-shell">
        <section className="admin-login-visual">
          <Link href="/" className="admin-login-back">
            <ArrowLeft size={17} />
            Back to website
          </Link>

          <div className="admin-login-brand">
            <div className="admin-login-brand-logo">
              <Wifi size={30} />
            </div>

            <div>
              <strong>NVP Provider</strong>
              <span>Administrator Portal</span>
            </div>
          </div>

          <div className="admin-login-copy">
            <span className="admin-login-eyebrow">Secure staff access</span>

            <h1>
              Manage requests.
              <span>Keep customers connected.</span>
            </h1>

            <p>
              Sign in to review installation applications, monitor trouble
              tickets, and manage the NVP Provider workflow.
            </p>

            <div className="admin-login-benefits">
              <div>
                <span>
                  <ShieldCheck size={20} />
                </span>

                <div>
                  <strong>Protected admin access</strong>
                  <small>Secure session-based authentication</small>
                </div>
              </div>

              <div>
                <span>
                  <LockKeyhole size={20} />
                </span>

                <div>
                  <strong>Private operations console</strong>
                  <small>Customer and request data stay restricted</small>
                </div>
              </div>
            </div>
          </div>

          <div className="admin-login-network">
            <div className="admin-login-ring ring-large">
              <div className="admin-login-ring ring-medium">
                <div className="admin-login-router">
                  <ShieldCheck size={38} />
                  <small>Admin Secure</small>
                </div>
              </div>
            </div>

            <div className="admin-login-status">
              <span />
              Authentication service online
            </div>
          </div>
        </section>

        <section className="admin-login-card">
          <div className="admin-login-card-header">
            <span className="admin-login-card-icon">
              <UserRound size={25} />
            </span>

            <div>
              <span className="admin-login-eyebrow">Welcome back</span>
              <h2>Admin sign in</h2>
              <p>Enter your administrator credentials to continue.</p>
            </div>
          </div>

          <form className="admin-login-form" onSubmit={handleSubmit}>
            <label className="admin-login-field">
              <span>Username</span>

              <div className="admin-login-input">
                <UserRound size={19} />

                <input
                  type="text"
                  name="username"
                  placeholder="Enter username"
                  autoComplete="username"
                  required
                />
              </div>
            </label>

            <label className="admin-login-field">
              <span>Password</span>

              <div className="admin-login-input">
                <LockKeyhole size={19} />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="admin-login-password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </label>

            {errorMessage && (
              <div className="admin-login-error" role="alert">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              className="admin-login-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle size={19} className="admin-login-spinner" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to dashboard
                  <span>→</span>
                </>
              )}
            </button>
          </form>

          <div className="admin-login-note">
            <ShieldCheck size={17} />
            <p>This portal is for authorized NVP Provider staff only.</p>
          </div>
        </section>
      </div>
    </main>
  );
}