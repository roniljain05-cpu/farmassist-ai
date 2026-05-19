import { createFileRoute } from "@tanstack/react-router";
import * as tmImage from "@teachablemachine/image";
import { useState } from "react";
import { Upload, Leaf, ShieldCheck } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import api from "@/lib/api";

export const Route = createFileRoute("/analyze")({
  component: AnalyzePage,
});

function AnalyzePage() {
  const [image, setImage] = useState<any>(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState("");
  const [confidence, setConfidence] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

useEffect(() => {
  const user = localStorage.getItem("user");

  if (!user) {
    navigate({ to: "/login" });
  }
}, []);

  const handleImage = (e: any) => {
    const file = e.target.files[0];

    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const analyzeImage = async () => {
    if (!image) {
      alert("Upload image first");
      return;
    }

    try {
      setLoading(true);

      const modelURL = "/model/model.json";
      const metadataURL = "/model/metadata.json";

      const model = await tmImage.load(modelURL, metadataURL);

      const img = document.getElementById(
        "preview-image"
      ) as HTMLImageElement;

      const prediction = await model.predict(img);

      let highest = prediction[0];

      prediction.forEach((p: any) => {
        if (p.probability > highest.probability) {
          highest = p;
        }
      });

      setResult(highest.className);
setConfidence((highest.probability * 100).toFixed(2));

try {

  // SAVE TO LOCAL STORAGE
  const oldScans = JSON.parse(
    localStorage.getItem("scans") || "[]"
  );

  oldScans.unshift({
    image: preview,
    result: highest.className,
    confidence: (highest.probability * 100).toFixed(2),
    date: new Date().toLocaleDateString(),
  });

  localStorage.setItem(
    "scans",
    JSON.stringify(oldScans)
  );

  // SAVE TO BACKEND
  await api.post("/api/scans", {
    disease: highest.className,
    confidence: highest.probability,
    image_url: preview,
    location: "Karnataka",
  });

  console.log("Scan saved successfully");

} catch (err) {

  console.log("Saving scan failed", err);
}
    } catch (err) {
      console.log(err);
      alert("Prediction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100 p-10">

      <div className="mx-auto max-w-7xl">

        <div className="mb-14 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-green-100 px-5 py-2 text-green-700">
            <Leaf className="h-5 w-5" />
            AI Powered Detection
          </div>

          <h1 className="mb-4 text-6xl font-black tracking-tight text-gray-900">
            Crop Disease
            <span className="text-green-600"> Detection</span>
          </h1>

          <p className="mx-auto max-w-2xl text-xl text-gray-600">
            Upload crop images and get instant AI-powered disease diagnosis
            with prevention recommendations.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-2">

          <div className="rounded-[35px] border border-white/50 bg-white/70 p-10 shadow-2xl backdrop-blur-xl">

            <div className="mb-8">
              <h2 className="mb-2 text-3xl font-bold text-gray-900">
                Upload Crop Image
              </h2>

              <p className="text-gray-500">
                JPG, PNG supported
              </p>
            </div>

            <label className="group flex cursor-pointer flex-col items-center justify-center rounded-[30px] border-2 border-dashed border-green-300 bg-green-50/50 p-16 transition-all duration-300 hover:scale-[1.02] hover:border-green-500 hover:bg-green-100">

              <Upload className="mb-5 h-20 w-20 text-green-600 transition-transform duration-300 group-hover:-translate-y-1" />

              <h3 className="mb-2 text-2xl font-bold text-gray-800">
                Drag & Drop Image
              </h3>

              <p className="mb-6 text-gray-500">
                or click to browse files
              </p>

              <div className="rounded-full bg-green-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-transform hover:scale-105">
                Choose Image
              </div>

              <input
                type="file"
                accept="image/*"
                onChange={handleImage}
                className="hidden"
              />
            </label>

            <div className="mt-8 rounded-2xl bg-green-50 p-6">
              <div className="mb-3 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-green-600" />
                <span className="font-semibold text-green-700">
                  Tips for Best Results
                </span>
              </div>

              <ul className="space-y-2 text-gray-600">
                <li>• Use clear leaf images</li>
                <li>• Focus on affected area</li>
                <li>• Good lighting improves accuracy</li>
              </ul>
            </div>
          </div>

          <div className="rounded-[35px] border border-white/50 bg-white/70 p-10 shadow-2xl backdrop-blur-xl">

            <h2 className="mb-8 text-3xl font-bold text-gray-900">
              AI Analysis Result
            </h2>

            {preview ? (
              <>
                <img
                  id="preview-image"
                  src={preview}
                  alt="preview"
                  className="mb-8 h-[350px] w-full rounded-[30px] object-cover shadow-xl"
                />

                <button
                  onClick={analyzeImage}
                  className="mb-8 w-full rounded-2xl bg-gradient-to-r from-green-500 to-green-700 py-5 text-xl font-bold text-white shadow-xl transition-all duration-300 hover:scale-[1.02]"
                >
                  {loading ? "Analyzing..." : "Analyze Crop"}
                </button>

                {result && (
                  <div className="animate-in fade-in zoom-in duration-500 rounded-[30px] bg-gradient-to-br from-green-50 to-white p-8 shadow-inner">

                    <div className="mb-4 text-sm font-semibold uppercase tracking-wider text-green-600">
                      Detected Disease
                    </div>

                    <h3 className="mb-3 text-5xl font-black text-gray-900">
                      {result}
                    </h3>

                    <div className="mb-5 inline-flex rounded-full bg-green-600 px-5 py-2 text-lg font-bold text-white">
                      {confidence}% Confidence
                    </div>

                    <div className="h-4 overflow-hidden rounded-full bg-green-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-green-400 to-green-700 transition-all duration-1000"
                        style={{
                          width: `${confidence}%`,
                        }}
                      />
                    </div>

                    <p className="mt-6 text-lg leading-relaxed text-gray-600">
                      AI successfully analyzed the crop image and identified
                      the disease with high confidence.
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="flex h-full min-h-[500px] flex-col items-center justify-center rounded-[30px] border-2 border-dashed border-gray-200 bg-gray-50">

                <Leaf className="mb-5 h-24 w-24 text-gray-300" />

                <h3 className="mb-2 text-3xl font-bold text-gray-700">
                  No Image Selected
                </h3>

                <p className="text-gray-500">
                  Upload crop image to start AI analysis
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}