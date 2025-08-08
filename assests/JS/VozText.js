class SpeechRecognitionApp {
    constructor() {
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.statusBox = document.getElementById('statusBox');
        this.statusText = document.getElementById('statusText');
        this.transcribedText = document.getElementById('transcribedText');

        this.recognition = null;
        this.isListening = false;

        this.init();
    }

    init() {
        // Inicializa VLibras
        new window.VLibras.Widget('https://vlibras.gov.br/app');

        // Configura eventos
        this.startBtn.addEventListener('click', () => this.startRecognition());
        this.stopBtn.addEventListener('click', () => this.stopRecognition());

        this.updateStatus('Pressione Iniciar para começar', 'info');
    }

    setupRecognition() {
        if (!('webkitSpeechRecognition' in window)) {
            this.updateStatus('Navegador não compatível. Use Chrome ou Edge.', 'error');
            this.startBtn.disabled = true;
            return null;
        }

        const recognition = new webkitSpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'pt-BR';
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            this.isListening = true;
            this.updateStatus('Ouvindo... Fale agora!', 'success');
            this.toggleButtons(true);
            this.transcribedText.innerHTML = '';
        };

        recognition.onerror = (event) => {
            console.error('Erro no reconhecimento:', event.error);
            this.isListening = false;
            this.updateStatus(this.getErrorMessage(event.error), 'error');
            this.toggleButtons(false);
        };

        recognition.onend = () => {
            if (this.isListening) {
                setTimeout(() => recognition.start(), 300);
            }
        };

        recognition.onresult = (event) => {
            const result = event.results[0][0];
            const transcript = result.transcript;
            const confidence = result.confidence;
            const timestamp = new Date().toLocaleTimeString();

            this.addTranscription(transcript, timestamp, confidence);
            this.activateVLibras();
        };

        return recognition;
    }

    startRecognition() {
        if (!this.recognition) {
            this.recognition = this.setupRecognition();
        }

        try {
            this.recognition.start();
        } catch (e) {
            this.updateStatus('Erro ao iniciar: ' + e.message, 'error');
        }
    }

    stopRecognition() {
        this.isListening = false;
        if (this.recognition) {
            this.recognition.stop();
        }
        this.updateStatus('Pronto para iniciar', 'info');
        this.toggleButtons(false);
    }

    addTranscription(text, timestamp, confidence) {
        const confidencePercent = Math.round(confidence * 100);
        const bubbleClass = confidencePercent > 80 ? 'high-confidence' :
            confidencePercent > 60 ? 'medium-confidence' : 'low-confidence';

        this.transcribedText.innerHTML = `
            <div class="speech-bubble ${bubbleClass}">
                <p>${text}</p>
                <small>${timestamp} • ${confidencePercent}% de precisão</small>
            </div>
            ${this.transcribedText.innerHTML}
        `;
    }

    activateVLibras() {
        setTimeout(() => {
            const librasBtn = document.querySelector('[vw-access-button]');
            if (librasBtn) librasBtn.click();
        }, 500);
    }

    updateStatus(message, type) {
        this.statusText.textContent = message;
        this.statusBox.className = `status-box ${type}`;
    }

    toggleButtons(listening) {
        this.startBtn.disabled = listening;
        this.stopBtn.disabled = !listening;
    }

    getErrorMessage(error) {
        const messages = {
            'no-speech': 'Nenhuma fala detectada',
            'audio-capture': 'Não foi possível acessar o microfone',
            'not-allowed': 'Permissão para microfone negada',
            'service-not-allowed': 'Serviço não permitido',
            'network': 'Problema de conexão'
        };
        return messages[error] || 'Erro desconhecido';
    }
}

// Inicia a aplicação quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    new SpeechRecognitionApp();
});