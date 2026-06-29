document.addEventListener('DOMContentLoaded', () => {
    // --- Elementos ---
    const asciiInput = document.getElementById('asciiInput');
    const binaryPreview = document.getElementById('binaryPreview');
    const playButton = document.getElementById('playButton');
    const stepButton = document.getElementById('stepButton');
    const senderStateDiv = document.getElementById('senderState');
    const receiverStateDiv = document.getElementById('receiverState');
    const receivedDataDiv = document.getElementById('receivedData');
    const interpretedDataDiv = document.getElementById('interpretedData');
    const receiverScreen = document.getElementById('receiverScreen');
    const langButtons = document.querySelectorAll('.language-selector button');
    
    // Fios do Barramento
    const clkWire = document.getElementById('clk-wire');
    const dataWires = [];
    for (let i = 7; i >= 0; i--) {
        dataWires.push(document.getElementById(`data-wire-${i}`));
    }

    // Analisador Lógico (Canvas)
    const canvas = document.getElementById('logicAnalyzerCanvas');
    const ctx = canvas.getContext('2d');
    const clearLogicAnalyzerButton = document.getElementById('clearLogicAnalyzerButton');

    // --- Constantes ---
    const STEP_DURATION_MS = 500; 
    const MAX_CHARS = 3;
    
    // Constantes do Canvas
    const CANVAS_WIDTH = canvas.width;
    const CANVAS_HEIGHT = canvas.height;
    const NUM_CHANNELS = 9; // CLK + 8 Dados
    const CHANNEL_HEIGHT = CANVAS_HEIGHT / NUM_CHANNELS;
    const PADDING_X_LABEL = 70; 
    const PADDING_X_RIGHT = 10; 
    
    const MAX_STEPS_FOR_DISPLAY = 1 + (MAX_CHARS * 3); // 1 + 9 = 10
    const BIT_WIDTH_PX = (CANVAS_WIDTH - PADDING_X_LABEL - PADDING_X_RIGHT) / MAX_STEPS_FOR_DISPLAY;
    
    // Cores e Mapeamentos
    const COLOR_GRID = '#ccc';
    const COLOR_TEXT = '#555';
    const COLOR_CURSOR = '#888888'; 
    const CHANNEL_KEYS = ['clk', 'd7', 'd6', 'd5', 'd4', 'd3', 'd2', 'd1', 'd0'];
    const CHANNEL_LABELS = {
        clk: "CLK", d7: "D7 (MSB)", d6: "D6", d5: "D5", d4: "D4",
        d3: "D3", d2: "D2", d1: "D1", d0: "D0 (LSB)"
    };
    const CHANNEL_COLORS = {
        clk: '#dc3545', // Vermelho
        d7: '#007bff', d6: '#007bff', d5: '#007bff', d4: '#007bff',
        d3: '#007bff', d2: '#007bff', d1: '#007bff', d0: '#007bff'
    };
    const CHANNEL_FILL_COLORS = {
        clk: '#dc354533', // Vermelho translúcido
        d7: '#007bff33', d6: '#007bff33', d5: '#007bff33', d4: '#007bff33',
        d3: '#007bff33', d2: '#007bff33', d1: '#007bff33', d0: '#007bff33'
    };
    const dataWireToHistoryKey = ['d7', 'd6', 'd5', 'd4', 'd3', 'd2', 'd1', 'd0'];

    // --- Variáveis de Estado ---
    let simulationState = 'idle'; 
    let fullCharacterList = [];
    let binaryStringsToSend = [];
    let currentCharIndex = 0;
    let currentStepInChar = 0; 
    let currentLang = 'pt-br';

    let logicAnalyzerHistory = {
        clk: [],
        d7: [], d6: [], d5: [], d4: [],
        d3: [], d2: [], d1: [], d0: []
    };

    // --- Traduções (Adicionado gndLabel) ---
    const translations = {
        'pt-br': {
            pageTitle: "Simulador de Barramento Paralelo",
            parallelConfig: "8 bits de dados (paralelo) + 1 bit de clock",
            senderTitle: "Dispositivo Transmissor",
            receiverTitle: "Dispositivo Receptor",
            busTitle: "Barramento",
            gndLabel: "GND Comum", // <-- ADICIONADO
            transmitLabel: "Terminal de Transmissão (máx 3):",
            transmitPlaceholder: "Ex: ABC",
            binaryLabel: "Binário (8 bits/char):",
            playTooltip: "Execução Contínua",
            stepTooltip: "Passo a Passo",
            stateIdle: "Estado: Idle",
            stateReady: "Estado: Pronto",
            stateFinished: "Estado: Finalizado",
            stateSetData: "Char {0}: Dados no barramento",
            stateClkHigh: "Char {0}: Clock HIGH (Captura)",
            stateClkLow: "Char {0}: Clock LOW (Fim)",
            receivedBinaryLabel: "Dados Capturados (Binário):",
            receivedAsciiLabel: "Dados Capturados (ASCII):",
            receiverScreenLabel: "Terminal de Recepção:",
            logicAnalyzerTitle: "Analisador Lógico (Barramento Paralelo)",
            clearLogicAnalyzer: "Limpar Analisador",
            developedBy: "Desenvolvido por Prof. Afonso Miguel",
            youtubeLinkText: "Canal YouTube",
            alertInputEmpty: "Por favor, insira de 1 a 3 caracteres para transmitir.",
        },
        'en-us': {
            pageTitle: "Parallel Bus Simulator",
            parallelConfig: "8 data bits (parallel) + 1 clock bit",
            senderTitle: "Transmitter Device",
            receiverTitle: "Receiver Device",
            busTitle: "Bus",
            gndLabel: "Common GND", // <-- ADICIONADO
            transmitLabel: "Transmission Terminal (max 3):",
            transmitPlaceholder: "Ex: ABC",
            binaryLabel: "Binary (8 bits/char):",
            playTooltip: "Continuous Run",
            stepTooltip: "Step by Step",
            stateIdle: "State: Idle",
            stateReady: "State: Ready",
            stateFinished: "State: Finished",
            stateSetData: "Char {0}: Data on bus",
            stateClkHigh: "Char {0}: Clock HIGH (Latch)",
            stateClkLow: "Char {0}: Clock LOW (End)",
            receivedBinaryLabel: "Latched Data (Binary):",
            receivedAsciiLabel: "Latched Data (ASCII):",
            receiverScreenLabel: "Reception Terminal:",
            logicAnalyzerTitle: "Logic Analyzer (Parallel Bus)",
            clearLogicAnalyzer: "Clear Analyzer",
            developedBy: "Developed by Prof. Afonso Miguel",
            youtubeLinkText: "YouTube Channel",
            alertInputEmpty: "Please enter 1 to 3 characters to transmit.",
        }
    };

    // --- Funções de Tradução ---
    function t(key, ...args) {
        let str = translations[currentLang]?.[key] || translations['pt-br']?.[key] || `Missing key: ${key}`;
        args.forEach((arg, index) => {
            str = str.replace(`{${index}}`, arg);
        });
        return str;
    }

    function setLanguage(lang) {
        currentLang = lang;
        document.querySelectorAll('[data-i18n-key]').forEach(el => {
            const key = el.dataset.i18nKey;
            if (key) el.textContent = t(key);
        });
        document.querySelectorAll('[data-i18n-key-status]').forEach(el => {
            const key = el.dataset.i18nKeyStatus;
            if (key && (simulationState === 'idle' || simulationState === 'finished')) {
                el.textContent = t(key);
            }
        });
        document.title = t('pageTitle');
        asciiInput.placeholder = t('transmitPlaceholder');
        playButton.title = t('playTooltip');
        stepButton.title = t('stepTooltip');
        langButtons.forEach(btn => {
            btn.classList.toggle('active-lang', btn.dataset.lang === currentLang);
        });
        if (simulationState === 'ready') {
             senderStateDiv.textContent = t('stateReady');
             receiverStateDiv.textContent = t('stateReady');
        } else if (simulationState === 'idle' || simulationState === 'finished') {
             senderStateDiv.textContent = t('stateIdle');
             receiverStateDiv.textContent = t('stateIdle');
        }
    }

    // --- Funções Auxiliares ---
    function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
    function charToBinary(char) {
        if (!char) return "00000000";
        return char.charCodeAt(0).toString(2).padStart(8, '0');
    }
    
    function clearPreviewHighlight() {
        document.querySelectorAll('#binaryPreview span.highlighted-char').forEach(el => {
            el.classList.remove('highlighted-char');
        });
    }

    function highlightPreviewChar(charIndex) {
        clearPreviewHighlight();
        const targetSpan = document.getElementById(`preview-char-${charIndex}`);
        if (targetSpan) {
            targetSpan.classList.add('highlighted-char');
        }
    }

    // --- Funções de UI e Estado ---
    
    function updateBusDisplay(binaryString, clkState) {
        const clkValue = clkState.toString();
        clkWire.className = `bus-wire ${clkValue === '1' ? 'high' : 'low'}`;
        clkWire.querySelector('.wire-value').textContent = clkValue;

        for (let i = 0; i < 8; i++) {
            const bitValue = binaryString[i]; 
            const wireEl = dataWires[i]; 
            wireEl.className = `bus-wire ${bitValue === '1' ? 'high' : 'low'}`;
            wireEl.querySelector('.wire-value').textContent = bitValue;
        }
        recordLogicAnalyzerState(binaryString, clkState); 
    }

    function updateButtonStates() {
        const isValidInput = asciiInput.value.length > 0 && asciiInput.value.length <= MAX_CHARS;
        asciiInput.disabled = (simulationState === 'running' || simulationState === 'stepping');

        if (simulationState === 'running') {
            playButton.disabled = true;
            stepButton.disabled = true;
        } else if (simulationState === 'stepping') {
            playButton.disabled = true;
            stepButton.disabled = false;
        } else { // idle or finished
            playButton.disabled = !isValidInput;
            stepButton.disabled = !isValidInput;
        }
    }

    function handleAsciiInput() {
        const chars = asciiInput.value.substring(0, MAX_CHARS).split('');
        let previewHTML = "";
        chars.forEach((char, charIndex) => {
            const binaryString = charToBinary(char);
            previewHTML += `<span id="preview-char-${charIndex}" class="char-group">${binaryString}</span>`;
            if (charIndex < chars.length - 1) {
                previewHTML += `&nbsp;&nbsp;`; 
            }
        });
        binaryPreview.innerHTML = previewHTML || "---";
        clearPreviewHighlight();
        
        if (simulationState !== 'running' && simulationState !== 'stepping') {
            simulationState = 'idle'; 
            initSimulationState(); 
        }
        updateButtonStates();
    }

    // --- Funções do Analisador Lógico (Canvas) ---

    function recordLogicAnalyzerState(dataBinaryString, clkState) {
        logicAnalyzerHistory.clk.push(clkState);
        for (let i = 0; i < 8; i++) {
            const bitValue = parseInt(dataBinaryString[i]);
            logicAnalyzerHistory[dataWireToHistoryKey[i]].push(bitValue);
        }
        drawLogicAnalyzer(); // Redesenha o canvas
    }

    function drawLogicAnalyzer() {
        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'start';

        CHANNEL_KEYS.forEach((key, channelIndex) => {
            const history = logicAnalyzerHistory[key];
            if (!history) return;

            const yBase = channelIndex * CHANNEL_HEIGHT;
            const yHigh = yBase + (CHANNEL_HEIGHT * 0.25);
            const yLow = yBase + (CHANNEL_HEIGHT * 0.75);
            
            ctx.fillStyle = COLOR_TEXT;
            ctx.fillText(CHANNEL_LABELS[key], 10, yBase + CHANNEL_HEIGHT / 2 + 4);
            
            ctx.strokeStyle = COLOR_GRID;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(PADDING_X_LABEL - 5, yLow);
            ctx.lineTo(CANVAS_WIDTH - PADDING_X_RIGHT, yLow);
            ctx.stroke();

            // --- Desenhar Preenchimento (Fill) ---
            ctx.fillStyle = CHANNEL_FILL_COLORS[key];
            ctx.beginPath();
            let currentXFill = PADDING_X_LABEL;
            
            ctx.moveTo(currentXFill, yLow); // Começa no Y baixo

            for (let i = 0; i < history.length; i++) {
                const bitValue = history[i];
                const yPos = (bitValue === 1) ? yHigh : yLow;

                if (i === 0) {
                    ctx.lineTo(currentXFill, yPos); // Linha vertical inicial
                } else {
                    const prevBitValue = history[i - 1];
                    const prevYPos = (prevBitValue === 1) ? yHigh : yLow;
                    
                    if (yPos !== prevYPos) {
                        ctx.lineTo(currentXFill, yPos); // Transição vertical
                    }
                }
                ctx.lineTo(currentXFill + BIT_WIDTH_PX, yPos); // Linha horizontal
                currentXFill += BIT_WIDTH_PX;
            }
            
            ctx.lineTo(currentXFill, yLow); // Desce no final
            ctx.lineTo(PADDING_X_LABEL, yLow); // Linha de base
            ctx.closePath();
            ctx.fill();

            // --- Desenhar Linha (Stroke) ---
            ctx.strokeStyle = CHANNEL_COLORS[key];
            ctx.lineWidth = 2;
            ctx.beginPath();

            let currentXStroke = PADDING_X_LABEL;
            for (let i = 0; i < history.length; i++) {
                const bitValue = history[i];
                const yPos = (bitValue === 1) ? yHigh : yLow;
                if (i === 0) {
                    ctx.moveTo(currentXStroke, yPos); 
                } else {
                    const prevBitValue = history[i - 1];
                    const prevYPos = (prevBitValue === 1) ? yHigh : yLow;
                    if (yPos !== prevYPos) {
                        ctx.lineTo(currentXStroke, yPos);
                    }
                }
                ctx.lineTo(currentXStroke + BIT_WIDTH_PX, yPos);
                currentXStroke += BIT_WIDTH_PX;
            }
            ctx.stroke();
        });

        // --- Desenhar Cursores de Clock (Rampa Ascendente) ---
        const clkHistory = logicAnalyzerHistory.clk;
        ctx.strokeStyle = COLOR_CURSOR;
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]); // Linha tracejada

        for (let i = 1; i < clkHistory.length; i++) {
            const bitValue = clkHistory[i];
            const prevBitValue = clkHistory[i-1];

            if (bitValue === 1 && prevBitValue === 0) { // Rampa ascendente
                const xCursor = PADDING_X_LABEL + (i * BIT_WIDTH_PX);
                
                ctx.beginPath();
                ctx.moveTo(xCursor, 0); // Topo
                ctx.lineTo(xCursor, CANVAS_HEIGHT); // Base
                ctx.stroke();
            }
        }
        ctx.setLineDash([]); // Reseta para linhas sólidas
    }

    function clearLogicAnalyzer() {
        for (const key in logicAnalyzerHistory) {
            logicAnalyzerHistory[key] = [];
        }
        drawLogicAnalyzer(); // Desenha um canvas limpo
    }

    // --- Funções Principais da Simulação ---

    function initSimulationState() {
        const chars = asciiInput.value.substring(0, MAX_CHARS).split('');
        if (chars.length === 0 || chars[0] === '') {
            simulationState = 'idle';
            return false; 
        }

        fullCharacterList = chars;
        binaryStringsToSend = chars.map(char => charToBinary(char));
        
        currentCharIndex = 0;
        currentStepInChar = 0;
        
        clearPreviewHighlight();
        receivedDataDiv.innerHTML = "---";
        interpretedDataDiv.textContent = "---";
        receiverScreen.textContent = "";
        senderStateDiv.textContent = t('stateReady');
        receiverStateDiv.textContent = t('stateReady');
        
        clearLogicAnalyzer(); // Limpa o histórico
        updateBusDisplay("00000000", 0); // Adiciona o estado IDLE inicial (history.length = 1)

        simulationState = 'ready'; 
        return true;
    }

    function executeStep() {
        if (simulationState !== 'running' && simulationState !== 'stepping') {
            if (simulationState !== 'ready') return;
        }

        if (simulationState === 'ready') {
             simulationState = 'stepping';
        }

        if (currentCharIndex >= binaryStringsToSend.length) {
            simulationState = 'finished';
            senderStateDiv.textContent = t('stateFinished');
            receiverStateDiv.textContent = t('stateFinished');
            updateBusDisplay("00000000", 0); 
            clearPreviewHighlight();
            updateButtonStates();
            return;
        }

        const charBin = binaryStringsToSend[currentCharIndex];
        const char = fullCharacterList[currentCharIndex];
        const displayCharIndex = currentCharIndex + 1;
        
        highlightPreviewChar(currentCharIndex); 

        switch (currentStepInChar) {
            case 0:
                updateBusDisplay(charBin, 0);
                senderStateDiv.textContent = t('stateSetData', displayCharIndex);
                receiverStateDiv.textContent = t('stateSetData', displayCharIndex);
                currentStepInChar = 1;
                break;
            case 1:
                updateBusDisplay(charBin, 1);
                senderStateDiv.textContent = t('stateClkHigh', displayCharIndex);
                receiverStateDiv.textContent = t('stateClkHigh', displayCharIndex);
                
                receivedDataDiv.textContent = charBin;
                interpretedDataDiv.textContent = char;
                receiverScreen.textContent += char;
                
                currentStepInChar = 2;
                break;
            case 2:
                updateBusDisplay(charBin, 0);
                senderStateDiv.textContent = t('stateClkLow', displayCharIndex);
                receiverStateDiv.textContent = t('stateClkLow', displayCharIndex);
                
                currentStepInChar = 0; 
                currentCharIndex++;    
                break;
        }
        
        if (simulationState === 'stepping' && currentCharIndex >= binaryStringsToSend.length && currentStepInChar === 0) {
             executeStep(); 
        }
        
        updateButtonStates();
    }

    async function runContinuousSimulation() {
        simulationState = 'running';
        updateButtonStates();
        try {
            while (simulationState === 'running') {
                executeStep();
                if (simulationState === 'finished') {
                    break;
                }
                await sleep(STEP_DURATION_MS);
            }
        } catch (error) {
            console.error("Erro em runContinuousSimulation:", error);
            simulationState = 'finished';
        } finally {
            updateButtonStates();
        }
    }

    // --- Event Listeners ---
    asciiInput.addEventListener('input', handleAsciiInput);

    playButton.addEventListener('click', () => {
        if (simulationState === 'running') return;
        
        if (simulationState === 'idle' || simulationState === 'finished') {
            if (!initSimulationState()) { 
                 alert(t('alertInputEmpty'));
                 updateButtonStates();
                 return;
            }
        }
        simulationState = 'running'; 
        runContinuousSimulation(); 
    });

    stepButton.addEventListener('click', () => {
        if (simulationState === 'running') return;
        
        if (simulationState === 'idle' || simulationState === 'finished') {
             if (!initSimulationState()) {
                 alert(t('alertInputEmpty'));
                 updateButtonStates();
                 return;
             }
        }
        simulationState = 'stepping'; 
        executeStep();
    });

    clearLogicAnalyzerButton.addEventListener('click', () => {
        clearLogicAnalyzer(); // Limpa
        if (simulationState !== 'running' && simulationState !== 'stepping') {
             updateBusDisplay("00000000", 0); // Adiciona o estado idle
        }
    });

    // Adiciona listener para botões de idioma
    langButtons.forEach(button => {
        button.addEventListener('click', () => {
            const lang = button.dataset.lang;
            if (lang && lang !== currentLang) {
                setLanguage(lang);
                handleAsciiInput(); // Atualiza o preview binário
            }
        });
    });

    // --- Inicialização da Página ---
    setLanguage(currentLang);
    handleAsciiInput(); 
    simulationState = 'idle'; 
    updateButtonStates();
    clearLogicAnalyzer(); // Limpa o analisador
    updateBusDisplay("00000000", 0); // Coloca o estado idle inicial
    
});