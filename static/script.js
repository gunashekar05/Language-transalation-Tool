const sourceText = document.getElementById("sourceText");
const translatedText = document.getElementById("translatedText");

const sourceLanguage = document.getElementById("sourceLanguage");
const targetLanguage = document.getElementById("targetLanguage");

const translateButton = document.getElementById("translateButton");
const buttonText = document.getElementById("buttonText");
const loader = document.getElementById("loader");

const clearButton = document.getElementById("clearButton");
const copyButton = document.getElementById("copyButton");
const swapButton = document.getElementById("swapButton");

const charCount = document.getElementById("charCount");
const status = document.getElementById("status");
const message = document.getElementById("message");

const speakSource = document.getElementById("speakSource");
const speakResult = document.getElementById("speakResult");


/* Character counter */
sourceText.addEventListener("input", () => {
    charCount.textContent = `${sourceText.value.length} / 5000`;
});


/* Translate */
translateButton.addEventListener("click", async () => {

    const text = sourceText.value.trim();
    const source = sourceLanguage.value;
    const target = targetLanguage.value;

    message.textContent = "";

    if (!text) {
        message.textContent = "Please enter some text to translate.";
        return;
    }

    if (source === target && source !== "auto") {
        translatedText.textContent = text;
        status.textContent = "Completed";
        return;
    }

    translateButton.disabled = true;
    buttonText.textContent = "Translating...";
    loader.classList.remove("hidden");
    status.textContent = "Translating...";

    try {

        const response = await fetch("/translate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: text,
                source: source,
                target: target
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Translation failed.");
        }

        translatedText.textContent = data.translation;
        status.textContent = "Completed";

    } catch (error) {

        translatedText.textContent = "Translation unavailable.";
        status.textContent = "Error";
        message.textContent = error.message;

    } finally {

        translateButton.disabled = false;
        buttonText.textContent = "Translate";
        loader.classList.add("hidden");
    }
});


/* Clear */
clearButton.addEventListener("click", () => {

    sourceText.value = "";

    translatedText.textContent =
        "Your translation will appear here...";

    charCount.textContent = "0 / 5000";

    status.textContent = "Ready";

    message.textContent = "";
});


/* Copy translation */
copyButton.addEventListener("click", async () => {

    const text = translatedText.textContent;

    if (
        !text ||
        text === "Your translation will appear here..."
    ) {
        message.textContent = "Nothing to copy.";
        return;
    }

    try {

        await navigator.clipboard.writeText(text);

        const originalText = copyButton.innerHTML;

        copyButton.innerHTML = "✓ Copied";

        setTimeout(() => {
            copyButton.innerHTML = originalText;
        }, 1500);

    } catch {
        message.textContent = "Unable to copy text.";
    }
});


/* Swap languages */
swapButton.addEventListener("click", () => {

    if (sourceLanguage.value === "auto") {
        message.textContent =
            "Auto Detect cannot be used when swapping languages.";
        return;
    }

    const oldSource = sourceLanguage.value;

    sourceLanguage.value = targetLanguage.value;
    targetLanguage.value = oldSource;

    const oldText = sourceText.value;

    if (
        translatedText.textContent !==
        "Your translation will appear here..."
    ) {
        sourceText.value = translatedText.textContent;

        translatedText.textContent = oldText ||
            "Your translation will appear here...";

        charCount.textContent =
            `${sourceText.value.length} / 5000`;
    }
});


/* Text to speech */
function speak(text) {

    if (!text || text.trim() === "") {
        message.textContent = "Nothing to read.";
        return;
    }

    if (!("speechSynthesis" in window)) {
        message.textContent =
            "Text-to-speech is not supported by this browser.";
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = "en-US";

    window.speechSynthesis.speak(speech);
}


speakSource.addEventListener("click", () => {
    speak(sourceText.value);
});


speakResult.addEventListener("click", () => {
    speak(translatedText.textContent);
});


/* Keyboard shortcut */
sourceText.addEventListener("keydown", (event) => {

    if (event.ctrlKey && event.enterKey) {
        translateButton.click();
    }
});


console.log("LinguaPro JavaScript loaded successfully.");
