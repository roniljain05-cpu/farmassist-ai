import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef, useMemo } from "react";

import {
  Map as MapIcon,
  Clock,
  MapPin,
  Search,
} from "lucide-react";

import { formatDistanceToNow } from "date-fns";

import { MOCK_DATA } from "@/data/mock_heatmap";

export const Route = createFileRoute("/heatmap")({
  component: HeatmapPage,
});

interface Analysis {
  id: string;
  disease: string;
  crop: string;
  severity: "High" | "Medium" | "Low";
  lat: number;
  lon: number;
  city: string;
  state: string;
  created_at: string;
}

const CROPS = [
  "All",
  "Rice",
  "Wheat",
  "Tomato",
  "Potato",
  "Corn",
];

const TIME_RANGES = [
  "All Time",
  "Last 7 Days",
  "Last 30 Days",
];

function HeatmapPage() {
  const [analyses] = useState<Analysis[]>(MOCK_DATA);

  const [filteredCrop, setFilteredCrop] =
    useState("All");

  const [timeRange, setTimeRange] =
    useState("All Time");

  const [searchQuery, setSearchQuery] =
    useState("");

  const [activeSearchFilter, setActiveSearchFilter] =
    useState<string | null>(null);

  const mapContainerRef =
    useRef<HTMLDivElement>(null);

  const mapRef = useRef<any>(null);

  const filteredAnalyses = useMemo(() => {
    return analyses.filter((a) => {
      const cropMatch =
        filteredCrop === "All" ||
        a.crop === filteredCrop;

      let timeMatch = true;

      const date = new Date(
        a.created_at
      ).getTime();

      const now = Date.now();

      if (timeRange === "Last 7 Days") {
        timeMatch =
          date > now - 7 * 24 * 60 * 60 * 1000;
      }

      if (timeRange === "Last 30 Days") {
        timeMatch =
          date > now - 30 * 24 * 60 * 60 * 1000;
      }

      let searchMatch = true;

      if (activeSearchFilter) {
        searchMatch =
          a.city
            .toLowerCase()
            .includes(
              activeSearchFilter.toLowerCase()
            ) ||
          a.state
            .toLowerCase()
            .includes(
              activeSearchFilter.toLowerCase()
            );
      }

      return (
        cropMatch &&
        timeMatch &&
        searchMatch
      );
    });
  }, [
    analyses,
    filteredCrop,
    timeRange,
    activeSearchFilter,
  ]);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const loadLeaflet = async () => {
      if ((window as any).L) {
        initMap();
        return;
      }

      const leafletCSS =
        document.createElement("link");

      leafletCSS.rel = "stylesheet";

      leafletCSS.href =
        "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";

      document.head.appendChild(leafletCSS);

      const script =
        document.createElement("script");

      script.src =
        "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";

      script.onload = () => {
        initMap();
      };

      document.body.appendChild(script);
    };

    const initMap = () => {
      const L = (window as any).L;

      if (!L || !mapContainerRef.current)
        return;

      if (mapRef.current) {
        mapRef.current.remove();
      }

      const map = L.map(
        mapContainerRef.current
      ).setView([22.5, 82.9], 5);

      mapRef.current = map;

      L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution:
            "© OpenStreetMap contributors",
        }
      ).addTo(map);

      filteredAnalyses.forEach((a) => {
        const color =
          a.severity === "High"
            ? "#ef4444"
            : a.severity === "Medium"
            ? "#f59e0b"
            : "#10b981";

        L.circleMarker([a.lat, a.lon], {
          radius: 10,
          fillColor: color,
          color: "#ffffff",
          weight: 2,
          opacity: 1,
          fillOpacity: 0.85,
        })
          .addTo(map)
          .bindPopup(`
            <div style="font-family:sans-serif;padding:4px">
              <h3 style="font-weight:bold;font-size:16px">
                ${a.disease}
              </h3>

              <p>${a.city}, ${a.state}</p>

              <p>${a.crop}</p>

              <p>${a.severity} Severity</p>
            </div>
          `);
      });
    };

    loadLeaflet();
  }, [filteredAnalyses]);

  return (
    <div className="min-h-screen bg-[#f8faf7]">
      <div className="flex h-[calc(100vh-80px)]">
        {/* MAP */}

        <div className="relative flex-1">
          <div
            ref={mapContainerRef}
            className="h-full w-full"
          />

          {/* TOP BAR */}

          <div className="absolute top-6 left-6 right-6 z-[1000] flex items-center justify-between">
            <div className="rounded-3xl bg-white/90 backdrop-blur-xl px-6 py-4 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-green-500 p-3 text-white">
                  <MapIcon className="h-6 w-6" />
                </div>

                <div>
                  <h1 className="text-3xl font-black text-gray-900">
                    CropWatch India
                  </h1>

                  <p className="text-sm font-medium text-gray-500">
                    Real-time Crop Disease Map
                  </p>
                </div>
              </div>
            </div>

            {/* SEARCH */}

            <div className="flex items-center gap-3 rounded-3xl bg-white/90 backdrop-blur-xl px-4 py-3 shadow-2xl">
              <Search className="h-5 w-5 text-gray-400" />

              <input
                type="text"
                placeholder="Search city..."
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(
                    e.target.value
                  )
                }
                className="bg-transparent outline-none"
              />

              <button
                onClick={() =>
                  setActiveSearchFilter(
                    searchQuery
                  )
                }
                className="rounded-2xl bg-green-500 px-5 py-2 font-semibold text-white hover:bg-green-600 transition"
              >
                Search
              </button>
            </div>
          </div>
        </div>

        {/* SIDEBAR */}

        <div className="w-[400px] overflow-y-auto border-l bg-white p-6">
          <h2 className="mb-6 text-4xl font-black text-gray-900">
            Latest Outbreaks
          </h2>

          <div className="space-y-5">
            {filteredAnalyses.map((a) => (
              <div
                key={a.id}
                onClick={() => {
                  if (mapRef.current) {
                    mapRef.current.flyTo(
                      [a.lat, a.lon],
                      10,
                      {
                        duration: 2,
                      }
                    );
                  }
                }}
                className="group cursor-pointer rounded-3xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:scale-[1.02] hover:border-green-300 hover:shadow-2xl"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      a.severity === "High"
                        ? "bg-red-100 text-red-600"
                        : a.severity ===
                          "Medium"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {a.severity}
                  </span>

                  <span className="text-xs font-bold text-gray-400">
                    {a.crop}
                  </span>
                </div>

                <h3 className="text-2xl font-black text-gray-900 transition-colors group-hover:text-green-600">
                  {a.disease}
                </h3>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-500">
                    <MapPin className="h-4 w-4" />

                    {a.city}, {a.state}
                  </div>

                  <div className="flex items-center gap-2 text-gray-400">
                    <Clock className="h-4 w-4" />

                    {formatDistanceToNow(
                      new Date(
                        a.created_at
                      ),
                      {
                        addSuffix: true,
                      }
                    )}
                  </div>
                </div>

                <div className="mt-4 opacity-0 transition-all duration-300 group-hover:opacity-100">
                  <div className="text-xs font-bold text-green-600">
                    Click to zoom location →
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}