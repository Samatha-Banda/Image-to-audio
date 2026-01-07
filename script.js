const upload = document.getElementById("upload");
const preview = document.getElementById("preview");
const textOutput = document.getElementById("text-output");
const speakBtn = document.getElementById("speakBtn");
const languageSelect = document.getElementById("language");

let extractedText = "";
let selectedLang = "eng";
let voiceCode = "en-US";
let availableVoices = [];

// Load voices when available
function loadVoices() {
  availableVoices = speechSynthesis.getVoices();
  if (availableVoices.length === 0) {
    // Sometimes voices are not ready yet
    speechSynthesis.onvoiceschanged = () => {
      availableVoices = speechSynthesis.getVoices();
    };
  }
}
loadVoices();

// Handle language change
languageSelect.addEventListener("change", () => {
  selectedLang = languageSelect.value;
  voiceCode = languageSelect.options[languageSelect.selectedIndex].dataset.voice;
});

// Show preview and process image
upload.addEventListener("change", () => {
  const file = upload.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = () => {
      preview.src = reader.result;

      textOutput.textContent = "⏳ Extracting text, please wait...";
      Tesseract.recognize(
        file,
        selectedLang,   // "eng" | "hin" | "tel"
        { logger: info => console.log(info) }
      ).then(({ data: { text } }) => {
        extractedText = text.trim();
        textOutput.textContent = extractedText || "⚠️ No text found!";

        if (extractedText) {
          speakText(extractedText);
        }
      });
    };
    reader.readAsDataURL(file);
  }
});

// Function to speak text
function speakText(text) {
  if (!text) return;

  // Pick correct voice
  let voice = availableVoices.find(v => v.lang === voiceCode);

  if (!voice) {
    alert(`⚠️ ${voiceCode} voice not available on this device. Using default English voice.`);
    voice = availableVoices.find(v => v.lang.startsWith("en")) || null;
  }

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = voice ? voice.lang : "en-US";
  if (voice) speech.voice = voice;

  window.speechSynthesis.cancel();
  setTimeout(() => window.speechSynthesis.speak(speech), 200); // small delay fixes timing issue
}

// Manual replay button
speakBtn.addEventListener("click", () => {
  if (extractedText) {
    speakText(extractedText);
  } else {
    alert("No text to read yet. Please upload an image.");
  }
});
