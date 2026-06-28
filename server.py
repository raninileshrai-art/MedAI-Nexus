
from flask import Flask, request, jsonify, send_from_directory
from google import genai
from dotenv import load_dotenv
from werkzeug.utils import secure_filename
import os


# Load environment variables
load_dotenv()

app = Flask(__name__, static_folder=".", static_url_path="")

# Create Gemini client
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

@app.route("/")
def home():
    return send_from_directory(".", "index.html")

@app.route("/upload-report", methods=["POST"])
def upload_report():

    if "report" not in request.files:
        return jsonify({
            "message": "No file selected."
        })

    file = request.files["report"]

    filename = secure_filename(file.filename)

    os.makedirs("uploads", exist_ok=True)

    filepath = os.path.join("uploads", filename)

    file.save(filepath)

    try:

        uploaded_file = client.files.upload(file=filepath)

        prompt = """
You are MedAI.

Analyze this medical report.

Explain:
- What this report is.
- Important values.
- Any abnormal findings.
- Explain everything in very simple English.

Do NOT diagnose.
Advise consulting a doctor.
"""

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                uploaded_file,
                prompt
            ]
        )

        return jsonify({
            "message": response.text
        })

    except Exception as e:

        return jsonify({
            "message": f"Error: {str(e)}"
        })

@app.route("/chat", methods=["POST"])
def chat():

    data = request.get_json()

    user_message = data.get("message", "")

    prompt = f"""
You are MedAI, an AI health assistant.

Rules:
- Give general health information only.
- Do NOT claim to diagnose diseases.
- Recommend seeing a qualified doctor when appropriate.
- If symptoms suggest a possible emergency, advise the user to seek immediate emergency medical care.
- Keep answers simple and easy to understand.

User:
{user_message}
"""

    try:

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        return jsonify({
            "reply": response.text
        })

    except Exception as e:

          return jsonify({
            "reply": f"Error: {str(e)}"
        })

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)