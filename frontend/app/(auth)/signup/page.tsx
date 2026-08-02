"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "../../components/toast";

const API = "http://localhost:4000";

export default function SignupPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!acceptedTerms) {
      showToast(
        "You must accept the Terms of Service and Privacy Policy to create an account.",
      );
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API}/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          name,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(
          data.message?.[0] ||
            data.message ||
            "Registration failed. Please try again.",
        );
        setLoading(false);
        return;
      }

      showToast("Account created successfully! You can now log in.", "success");
      setTimeout(() => router.push("/login"), 1500);
    } catch {
      showToast(
        "Unable to connect to the server. Please check your internet connection and try again.",
      );
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* LEFT SIDE */}
      <div
        className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-cover bg-center p-10"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1515879218367-8466d910aaa4?q=80&w=1600&auto=format&fit=crop')",
        }}
      >
        <div className="absolute inset-0 bg-black/75" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/10 backdrop-blur">
            <span className="text-lg font-bold text-white">&lt;/&gt;</span>
          </div>

          <div>
            <h1 className="text-xl font-bold text-white">DevHub</h1>
            <p className="text-sm text-zinc-300">Developer Community</p>
          </div>
        </div>

        <div className="relative z-10 max-w-xl">
          <h2 className="text-6xl font-bold leading-tight text-white">
            Build the Future
            <br />
            Together
          </h2>

          <p className="mt-6 text-lg leading-8 text-zinc-300">
            Join a thriving community of developers, share your projects,
            collaborate, and build amazing products together.
          </p>

          <div className="mt-10 flex gap-12">
            <div>
              <h3 className="text-4xl font-bold text-white">50K+</h3>
              <p className="text-zinc-400">Developers</p>
            </div>

            <div>
              <h3 className="text-4xl font-bold text-white">10K+</h3>
              <p className="text-zinc-400">Projects</p>
            </div>

            <div>
              <h3 className="text-4xl font-bold text-white">100+</h3>
              <p className="text-zinc-400">Countries</p>
            </div>
          </div>

          <div className="mt-14">
            <p className="mb-4 text-sm text-zinc-400">
              Trusted by developers from
            </p>

            <div className="flex gap-4">
              {["GitHub", "GitLab", "Stack"].map((item) => (
                <div
                  key={item}
                  className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-white backdrop-blur"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          <h1 className="text-4xl font-bold text-zinc-900">
            Create Your Account
          </h1>

          <p className="mt-2 text-zinc-500">
            Start your journey with our developer community
          </p>

          <form onSubmit={handleSignup} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">Username</label>

              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="your_username"
                className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Email Address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="developer@example.com"
                className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Password</label>

              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-zinc-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            <label className="flex items-center gap-3 text-sm text-zinc-600">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="h-4 w-4 rounded"
              />

              <span>
                I agree to the{" "}
                <span className="font-semibold">Terms of Service</span> and{" "}
                <span className="font-semibold">Privacy Policy</span>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-zinc-950 py-3 font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-zinc-200" />
            <span className="text-sm text-zinc-400">
              Already have an account?
            </span>
            <div className="h-px flex-1 bg-zinc-200" />
          </div>

          <button
            onClick={() => router.push("/login")}
            className="w-full rounded-xl border border-zinc-300 py-3 font-medium transition hover:bg-zinc-50"
          >
            Sign in instead
          </button>
        </div>
      </div>
    </div>
  );
}
