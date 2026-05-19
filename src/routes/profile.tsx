import { createFileRoute } from "@tanstack/react-router";
import {
  Crown,
  Globe,
  LogOut,
  Sparkles,
  Loader2,
  Image as ImageIcon,
  MapPin,
  Calendar,
} from "lucide-react";

import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import api from "@/lib/api";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { t, i18n } = useTranslation();

  const [user, setUser] = useState<any>(null);
  const [scans, setScans] = useState<any[]>([]);
  const [loadingScans, setLoadingScans] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const savedScans = JSON.parse(
      localStorage.getItem("scans") || "[]"
    );

    setScans(savedScans);

    setLoadingScans(false);
  }, []);

  const handleSignOut = () => {
    setSigningOut(true);

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setTimeout(() => {
      window.location.href = "/login";
    }, 1000);
  };

  const fullName = user?.name || "Farmer";
  const email = user?.email || "farmer@gmail.com";
  const initial = fullName.charAt(0).toUpperCase();

  // DAILY USAGE
  const scansToday = scans.length;
  const totalScans = 20;
  const progress = Math.min(
    (scansToday / totalScans) * 100,
    100
  );

  const lang = i18n.language;

  const setLang = (l: string) => {
    i18n.changeLanguage(l);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:py-14">

      {/* PROFILE CARD */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-lg">
        <div className="flex items-center gap-4">

          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-600 text-2xl font-bold text-white">
            {initial}
          </div>

          <div className="flex-1">
            <h1 className="text-2xl font-bold">
              {fullName}
            </h1>

            <p className="text-sm text-gray-500">
              {email}
            </p>
          </div>

          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
            Free
          </span>
        </div>
      </div>

      {/* DAILY USAGE */}
      <div className="mt-5 rounded-3xl border border-border bg-card p-6 shadow-lg">

        <div className="flex items-center justify-between">

          <div>
            <h2 className="text-lg font-bold">
              Daily usage
            </h2>

            <p className="text-sm text-gray-500">
              {scansToday} of 20 scans used today
            </p>
          </div>

          <span className="text-3xl font-black text-green-600">
            {scansToday}/20
          </span>
        </div>

        {/* PROGRESS BAR */}
        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-gray-200">

          <div
            className="h-full rounded-full bg-green-500 transition-all duration-1000"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
      </div>

      {/* SCAN HISTORY */}
      <div className="mt-5 rounded-3xl border border-border bg-card p-6 shadow-lg">

        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
          <ImageIcon className="h-5 w-5 text-green-600" />
          Your Scan History
        </h2>

        {loadingScans ? (
          <div className="flex flex-col items-center py-10">

            <Loader2 className="h-6 w-6 animate-spin text-green-600" />

            <p className="mt-2 text-sm text-gray-500">
              Loading scans...
            </p>
          </div>

        ) : scans.length === 0 ? (

          <div className="rounded-2xl border border-dashed p-10 text-center text-gray-500">
            No scans yet
          </div>

        ) : (

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">

            {scans.map((scan, index) => (

              <div
                key={index}
                className="group overflow-hidden rounded-2xl border bg-white shadow hover:shadow-xl transition-all duration-300"
              >

                <img
                  src={scan.image}
                  alt="scan"
                  className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                <div className="p-3">

                  <p className="font-bold text-sm">
                    {scan.result}
                  </p>

                  <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                    <Calendar className="h-3 w-3" />
                    {scan.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* UPGRADE */}
      <div className="mt-5 rounded-3xl border border-green-200 bg-gradient-to-br from-green-50 to-green-100 p-6 shadow-lg">

        <div className="flex items-start gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white">
            <Crown className="h-5 w-5" />
          </div>

          <div className="flex-1">
            <h3 className="text-xl font-bold">
              Upgrade to Pro
            </h3>

            <p className="mt-1 text-sm text-gray-600">
              Unlimited scans, export history,
              priority AI analysis.
            </p>
          </div>
        </div>

        <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-green-600 py-3 font-semibold text-white hover:bg-green-700 transition-all">

          <Sparkles className="h-4 w-4" />
          Upgrade to Pro
        </button>
      </div>

      {/* LANGUAGE */}
      <div className="mt-5 rounded-3xl border border-border bg-card p-6 shadow-lg">

        <h2 className="flex items-center gap-2 text-lg font-bold">

          <Globe className="h-5 w-5 text-green-600" />

          Language
        </h2>

        <div className="mt-4 flex gap-3">

          {[
            {
              code: "en",
              label: "English",
            },
            {
              code: "hi",
              label: "हिन्दी",
            },
            {
              code: "kn",
              label: "ಕನ್ನಡ",
            },
          ].map((l) => (

            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                lang === l.code
                  ? "bg-green-600 text-white"
                  : "border border-gray-300 bg-white"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* LOGOUT */}
      <button
        onClick={handleSignOut}
        disabled={signingOut}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border py-3 font-semibold text-gray-600 hover:bg-red-50 hover:text-red-600 transition-all"
      >

        {signingOut ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <LogOut className="h-4 w-4" />
        )}

        {signingOut
          ? "Signing out..."
          : "Sign out"}
      </button>
    </div>
  );
}