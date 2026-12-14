import os

from flask import Flask, jsonify
from flask_cors import CORS

# 1. Create the Flask application instance at module level.
# Gunicorn looks for this `app` variable (e.g., `gunicorn app:app`).
app = Flask(__name__)

# 2. Configure Cross-Origin Resource Sharing (CORS).
# This allows your Vercel frontend to make browser requests to this backend.
allowed_origins = [
    origin.strip()
    for origin in os.environ.get(
        "CORS_ORIGINS", "https://traffic-wheat.vercel.app"
    ).split(",")
    if origin.strip()
]
CORS(app, resources={r"/*": {"origins": allowed_origins}})


# 3. Define the home route ("/").
# When someone visits the root URL, this function runs.
@app.route("/", methods=["GET"])
def home():
    return jsonify(
        {
            "message": "Smart AI Traffic Management backend is running!",
            "status": "ok",
        }
    )


# 4. Define a health-check route ("/health").
# Hosting platforms like Render can ping this endpoint to verify the server is alive.
@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy"})


# 5. Start the server when this file is run directly (e.g., `python app.py`).
# In production on Render, Gunicorn imports `app` directly and runs it instead.
if __name__ == "__main__":
    # Read the PORT provided by the hosting platform, defaulting to 5000 locally.
    port = int(os.environ.get("PORT", 5000))
    # host="0.0.0.0" accepts connections from outside the local container/machine.
    # debug=False disables Flask debug mode for production safety.
    app.run(host="0.0.0.0", port=port, debug=False)
