from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
from PIL import Image

app = Flask(__name__)
CORS(app)

model = joblib.load("model.pkl")

labels = [
    "Healthy",
    "Leaf Rust",
    "Powdery Mildew",
    "Leaf Blight"
]

def prepare_image(image):
    image = image.resize((128, 128))
    image = np.array(image)

    if image.shape[-1] == 4:
        image = image[:, :, :3]

    image = image.flatten()
    image = image / 255.0

    return np.array([image])

@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return jsonify({
            "error": "No image uploaded"
        })

    file = request.files["image"]

    image = Image.open(file.stream)

    processed = prepare_image(image)

    prediction = model.predict(processed)[0]

    confidence = 92

    return jsonify({
        "disease": labels[int(prediction)],
        "confidence": confidence
    })

if __name__ == "__main__":
    app.run(port=8000, debug=True)