import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import api from "@/lib/api";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await api.post("/api/auth/signup", {
        name,
        email,
        password,
      });

      console.log("Signup success:", res.data);

      localStorage.setItem("token", res.data.token);

      localStorage.setItem(
        "user",
        JSON.stringify(res.data.user)
      );

      alert("Signup successful");

      window.location.href = "/profile";

    } catch (err: any) {

      console.log("FULL ERROR:", err);

      console.log("Backend Error:", err?.response?.data);

      alert(
        err?.response?.data?.message ||
        "Signup failed"
      );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSignup}
        className="flex w-[380px] flex-col gap-4 rounded-2xl bg-white p-8 shadow-xl"
      >
        <h1 className="text-3xl font-bold text-center">
          Create Account
        </h1>

        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-xl border p-3 outline-none focus:border-green-500"
          required
        />

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-xl border p-3 outline-none focus:border-green-500"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-xl border p-3 outline-none focus:border-green-500"
          required
        />

        <button
          type="submit"
          className="rounded-xl bg-green-600 p-3 text-white font-semibold hover:bg-green-700 transition"
        >
          Create Account
        </button>
      </form>
    </div>
  );
}

export default SignupPage;