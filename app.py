from flask import Flask, render_template, request, jsonify
import requests

app = Flask(__name__)

TRANSLATION_API = "https://api.mymemory.translated.net/get"

LANGUAGES = {
    "auto": "Auto Detect",
    "en": "English",
    "hi": "Hindi",
    "kn": "Kannada",
    "ta": "Tamil",
    "te": "Telugu",
    "ml": "Malayalam",
    "mr": "Marathi",
    "bn": "Bengali",
    "gu": "Gujarati",
    "pa": "Punjabi",
    "fr": "French",
    "de": "German",
    "es": "Spanish",
    "it": "Italian",
    "pt": "Portuguese",
    "ru": "Russian",
    "ja": "Japanese",
    "ko": "Korean",
    "zh": "Chinese",
    "ar": "Arabic"
}


@app.route("/")
def home():
    return render_template("index.html", languages=LANGUAGES)


@app.route("/translate", methods=["POST"])
def translate():
    try:
        data = request.get_json()

        text = data.get("text", "").strip()
        source = data.get("source", "auto")
        target = data.get("target", "en")

        if not text:
            return jsonify({
                "success": False,
                "error": "Please enter text to translate."
            }), 400

        if source == target:
            return jsonify({
                "success": True,
                "translation": text
            })

        if source == "auto":
            source = "en"

        response = requests.get(
            TRANSLATION_API,
            params={
                "q": text,
                "langpair": f"{source}|{target}"
            },
            timeout=10
        )

        response.raise_for_status()

        result = response.json()

        translated_text = result.get(
            "responseData", {}
        ).get(
            "translatedText", ""
        )

        if not translated_text:
            return jsonify({
                "success": False,
                "error": "No translation was returned."
            }), 500

        return jsonify({
            "success": True,
            "translation": translated_text
        })

    except requests.exceptions.Timeout:
        return jsonify({
            "success": False,
            "error": "Translation service timed out."
        }), 504

    except requests.exceptions.RequestException:
        return jsonify({
            "success": False,
            "error": "Unable to connect to translation service."
        }), 503

    except Exception as error:
        print("Error:", error)

        return jsonify({
            "success": False,
            "error": "Something went wrong."
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
