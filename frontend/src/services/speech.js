// Speech Service using Web Speech API for PrepAI

class SpeechService {
  constructor() {
    this.synth = window.speechSynthesis;
    this.recognition = null;
    this.isListening = false;
    
    // Initialize Web Speech Recognition if available
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';
    }
  }

  // Text to Speech
  speak(text, onStart = null, onEnd = null) {
    if (!this.synth) return;
    
    // Cancel any active speech
    this.synth.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Attempt to select a high quality natural English voice
    const voices = this.synth.getVoices();
    const englishVoice = voices.find(voice => 
      voice.name.includes("Google US English") || 
      voice.name.includes("Natural") || 
      voice.lang === "en-US"
    );
    
    if (englishVoice) {
      utterance.voice = englishVoice;
    }
    
    utterance.rate = 0.95; // Slightly slower for clarity
    utterance.pitch = 1.0;
    
    if (onStart) utterance.onstart = onStart;
    if (onEnd) utterance.onend = onEnd;
    
    this.synth.speak(utterance);
  }

  cancelSpeak() {
    if (this.synth) {
      this.synth.cancel();
    }
  }

  // Speech to Text (Recognition)
  startListening(onTranscript, onError, onEnd) {
    if (!this.recognition) {
      if (onError) onError("Speech Recognition not supported in this browser. Please use Google Chrome or Microsoft Edge.");
      return;
    }

    if (this.isListening) return;

    this.isListening = true;
    
    this.recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript && onTranscript) {
        onTranscript(finalTranscript);
      }
    };

    this.recognition.onerror = (event) => {
      this.isListening = false;
      if (onError) onError(event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      if (onEnd) onEnd();
    };

    try {
      this.recognition.start();
    } catch (e) {
      if (onError) onError(e.message);
    }
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }
}

export const speech = new SpeechService();
