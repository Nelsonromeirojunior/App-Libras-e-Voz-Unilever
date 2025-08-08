document.addEventListener('DOMContentLoaded', function () {
    const startBtn = document.getElementById('startBtn');
    const stopBtn = document.getElementById('stopBtn');
    const librasBtn = document.getElementById('librasBtn');
    const status = document.getElementById('status');
    const transcribedText = document.getElementById('transcribedText');

    let recognition;
    let isListening = false;

    // Inicializa VLibras (sem auto-ativar)
    new window.VLibras.Widget('https://vlibras.gov.br/app');

    // Configura o reconhecimento de voz
    function setupRecognition() {
        if (!('webkitSpeechRecognition' in window)) {
            updateStatus('Seu navegador não suporta reconhecimento de voz', 'error');
            startBtn.disabled = true;
            return null;
        }

        const recognition = new webkitSpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'pt-BR';

        recognition.onstart = function () {
            isListening = true;
            updateStatus('Ouvindo... Fale agora!', 'success');
            toggleButtons(true);
            transcribedText.innerHTML = '';
        };

        recognition.onerror = function (event) {
            console.error('Erro:', event.error);
            isListening = false;
            updateStatus('Erro: ' + getErrorMessage(event.error), 'error');
            toggleButtons(false);
        };

        recognition.onend = function () {
            if (isListening) {
                setTimeout(() => recognition.start(), 300);
            }
        };

        recognition.onresult = function (event) {
            const transcript = event.results[0][0].transcript;
            const timestamp = new Date().toLocaleTimeString();

            transcribedText.innerHTML = `
                <div class="speech-bubble">
                    <p>${transcript}</p>
                    <small>${timestamp}</small>
                </div>
                ${transcribedText.innerHTML}
            `;
        };

        return recognition;
    }

    // Funções auxiliares
    function updateStatus(message, type) {
        status.innerHTML = `<i class="bi bi-${getStatusIcon(type)}"></i> <span>${message}</span>`;
        status.className = `status-box ${type}`;
    }

    function getStatusIcon(type) {
        const icons = {
            'success': 'mic-fill',
            'error': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    function toggleButtons(listening) {
        startBtn.disabled = listening;
        stopBtn.disabled = !listening;
    }

    function getErrorMessage(error) {
        const messages = {
            'no-speech': 'Nenhuma fala detectada',
            'audio-capture': 'Microfone não disponível',
            'not-allowed': 'Permissão negada'
        };
        return messages[error] || 'Erro desconhecido';
    }

    // Event listeners
    startBtn.addEventListener('click', function () {
        if (!recognition) {
            recognition = setupRecognition();
        }
        try {
            recognition.start();
        } catch (e) {
            updateStatus('Erro ao iniciar: ' + e.message, 'error');
        }
    });

    stopBtn.addEventListener('click', function () {
        isListening = false;
        if (recognition) {
            recognition.stop();
        }
        updateStatus('Pronto para iniciar', 'info');
        toggleButtons(false);
    });

    librasBtn.addEventListener('click', function () {
        const librasButton = document.querySelector('[vw-access-button]');
        if (librasButton) {
            librasButton.click();
        }
    });
});