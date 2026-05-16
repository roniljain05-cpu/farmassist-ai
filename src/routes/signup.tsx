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

  const handleSignup = async (e: any) => {
    e.preventDefault();

    console.log("Signup button clicked");

    try {

      console.log("Sending data:", {
        name,
        email,
        password,
      });

      const res = await api.post("/auth/signup", {
        name,
        email,
        password,
      });

      console.log("Signup success:", res.data);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      window.location.href = "/profile";

    } catch (err: any) {

      console.log("Signup error:", err);

      alert(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <form
        onSubmit={handleSignup}
        className="flex w-[350px] flex-col gap-4 rounded-xl border p-6"
      >
        <h1 className="text-2xl font-bold">Signup</h1>

        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded border p-2"
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded border p-2"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded border p-2"
        />

        <button
          type="submit"
          className="rounded bg-black p-2 text-white"
        >
          Create Account
        </button>
      </form>
    </div>
  );
}