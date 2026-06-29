document.addEventListener('DOMContentLoaded', () => {
    // --- Elementos ---
    const asciiInput = document.getElementById('asciiInput');
    const binaryPreview = document.getElementById('binaryPreview');
    const playButton = document.getElementById('playButton');
    const stepButton = document.getElementById('stepButton');
    const wire = document.getElementById('wire');
    const bitMarker = document.getElementById('bitMarker');
    const receivedDataDiv = document.getElementById('receivedData');
    const interpretedDataDiv = document.getElementById('interpretedData');
    const receiverScreen = document.getElementById('receiverScreen');
    const senderStateDiv = document.getElementById('senderState');
    const receiverStateDiv = document.getElementById('receiverState');
    const canvas = document.getElementById('oscilloscopeCanvas');
    const ctx = canvas.getContext('2d');
    const langButtons = document.querySelectorAll('.language-selector button');

    // --- Constantes ---
    const BIT_DURATION_MS = 200; const MAX_CHARS = 3;
    const CANVAS_WIDTH = canvas.width; const CANVAS_HEIGHT = canvas.height;
    const Y_HIGH = CANVAS_HEIGHT * 0.25; const Y_LOW = CANVAS_HEIGHT * 0.75;
    const FRAME_SIZE = 1 + 8 + 1; const MAX_TOTAL_BITS_DRAW = 1 + MAX_CHARS * FRAME_SIZE;
    const PADDING_X = 15; const BIT_WIDTH_PX = (CANVAS_WIDTH - 2 * PADDING_X) / MAX_TOTAL_BITS_DRAW;
    const COLOR_IDLE = '#007bff'; const COLOR_DATA = '#007bff'; const COLOR_START = '#28a745';
    const COLOR_STOP = '#dc3545'; const COLOR_GRID = '#ccc'; const COLOR_TEXT = '#555';
    const COLOR_BIT_VALUE = '#333'; const HIGHLIGHT_CLASS_PREVIEW = 'highlighted-bit';
    const HIGHLIGHT_CLASS_RECEIVED = 'highlighted-received-bit';

    // --- Variáveis de Estado ---
    let simulationState = 'idle'; let binaryStringsToSend = []; let fullTargetWaveform = [];
    let currentDrawnBits = []; let currentOscBitIndex = -1;
    let currentReceivedBitsForInterpretation = []; let highlightedPreviewSpanElement = null;
    let currentLang = 'pt-br';

    // --- Traduções (COM A CHAVE developedBy ADICIONADA) ---
    const translations = {
        'pt-br': {
            pageTitle: "Simulador de Comunicação UART", senderTitle: "Dispositivo Transmissor", receiverTitle: "Dispositivo Receptor",
            transmitLabel: "Terminal de Transmissão:", transmitPlaceholder: "Ex: Olá", binaryLabel: "Binário (8 bits/char):",
            playTooltip: "Execução Contínua", stepTooltip: "Passo a Passo", stateIdle: "Estado: Idle", stateReady: "Estado: Pronto",
            stateRunning: "Executando Char {0}...", stateFinished: "Estado: Finalizado", receivedBitsLabel: "Bits Recebidos (atual char):",
            interpretedDataLabel: "Interpretado (atual char):", receiverScreenLabel: "Terminal de Recepção:", oscilloscopeTitle: "Visualização (Osciloscópio)",
            uartConfig: "8 bits - 1 stop bit - sem paridade",
            developedBy: "Desenvolvido por Prof. Afonso Miguel", // <<<<< ADICIONADO
            youtubeLinkText: "Canal YouTube", bitMarkerIdle: "Idle (1)", bitMarkerStart: "Start Bit (0)", bitMarkerStop: "Stop Bit (1)",
            bitMarkerData: "Char {0}: D{1} ({2})", interpretationError: "Erro!", interpretationNonPrintable: "(não imprimível)",
            interpretationFormat: "{0}(Bin)={1}(Dec)='{2}'", alertInputEmpty: "Por favor, insira de 1 a 3 caracteres para transmitir.",
        },
        'en-us': {
            pageTitle: "UART Communication Simulator", senderTitle: "Transmitter Device", receiverTitle: "Receiver Device",
            transmitLabel: "Transmission Terminal:", transmitPlaceholder: "Ex: Hi!", binaryLabel: "Binary (8 bits/char):",
            playTooltip: "Continuous Run", stepTooltip: "Step by Step", stateIdle: "State: Idle", stateReady: "State: Ready",
            stateRunning: "Running Char {0}...", stateFinished: "State: Finished", receivedBitsLabel: "Received Bits (current char):",
            interpretedDataLabel: "Interpreted (current char):", receiverScreenLabel: "Reception Terminal:", oscilloscopeTitle: "Visualization (Oscilloscope)",
            uartConfig: "8 bits - 1 stop bit - no parity",
            developedBy: "Developed by Prof. Afonso Miguel", // <<<<< ADICIONADO
            youtubeLinkText: "YouTube Channel", bitMarkerIdle: "Idle (1)", bitMarkerStart: "Start Bit (0)", bitMarkerStop: "Stop Bit (1)",
            bitMarkerData: "Char {0}: D{1} ({2})", interpretationError: "Error!", interpretationNonPrintable: "(non-printable)",
            interpretationFormat: "{0}(Bin)={1}(Dec)='{2}'", alertInputEmpty: "Please enter 1 to 3 characters to transmit.",
        }
    };

    // --- Função para obter tradução ---
     function t(key, ...args) { let str = translations[currentLang]?.[key] || translations['pt-br']?.[key] || `Missing key: ${key}`; args.forEach((arg, index) => { str = str.replace(`{${index}}`, arg); }); return str; }

    // --- Função para Definir Idioma ---
     function setLanguage(lang) { currentLang = lang; console.log("Setting language to:", currentLang); try { document.querySelectorAll('[data-i18n-key]').forEach(el => { const key = el.dataset.i18nKey; if (key) { el.textContent = t(key); } }); document.querySelectorAll('[data-i18n-key-status]').forEach(el => { const key = el.dataset.i18nKeyStatus; if (key && (simulationState === 'idle' || simulationState === 'finished')) { el.textContent = t(key); } else if (simulationState === 'ready') { el.textContent = t('stateReady'); } }); asciiInput.placeholder = t('transmitPlaceholder'); playButton.title = t('playTooltip'); stepButton.title = t('stepTooltip'); if (simulationState === 'idle' || simulationState === 'finished') { bitMarker.textContent = t('bitMarkerIdle'); } langButtons.forEach(btn => { btn.classList.toggle('active-lang', btn.dataset.lang === currentLang); }); console.log("Language update complete."); } catch(error) { console.error("Erro em setLanguage:", error) } }

    // --- Funções Auxiliares ---
    function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
    function charToBinary(char) { if (!char) return ""; return char.charCodeAt(0).toString(2).padStart(8, '0'); }
    function clearPreviewHighlight() { if (highlightedPreviewSpanElement) { try { highlightedPreviewSpanElement.classList.remove(HIGHLIGHT_CLASS_PREVIEW); } catch (e) { /*ignora*/ } highlightedPreviewSpanElement = null; } }
    function clearReceivedHighlight() { const fs = receivedDataDiv.querySelector('span:first-child'); if (fs) { try { fs.classList.remove(HIGHLIGHT_CLASS_RECEIVED); } catch (e) { /*ignora*/ } } }

    // --- Função setWireState ---
     function setWireState(level, text) { try { wire.className = (level === 1) ? 'high' : 'low'; if (bitMarker) { bitMarker.textContent = text; } else { console.error("Elemento bitMarker não encontrado!"); } } catch (error) { console.error("Erro em setWireState:", error) } }

    // --- Funções de UI e Estado ---
     function updateButtonStates() { try { const isValidInput = asciiInput.value.length > 0 && asciiInput.value.length <= MAX_CHARS; asciiInput.disabled = (simulationState === 'running' || simulationState === 'stepping'); if (simulationState === 'running') { playButton.disabled = true; stepButton.disabled = true; } else if (simulationState === 'stepping') { playButton.disabled = true; stepButton.disabled = false; } else if (simulationState === 'finished') { playButton.disabled = !isValidInput; stepButton.disabled = !isValidInput; } else { playButton.disabled = !isValidInput; stepButton.disabled = !isValidInput; } } catch (error) { console.error("Erro em updateButtonStates:", error); } }
     function handleAsciiInput() { try { const chars = asciiInput.value.substring(0, MAX_CHARS).split(''); let previewHTML = ""; chars.forEach((char, charIndex) => { const binaryString = charToBinary(char); for (let bitIndex = 0; bitIndex < binaryString.length; bitIndex++) { const bitValue = binaryString[bitIndex]; const spanId = `preview-char${charIndex}-bit${bitIndex}`; previewHTML += `<span id="${spanId}">${bitValue}</span>`; } if (charIndex < chars.length - 1) { previewHTML += ` <span class="separator">|</span> `; } }); binaryPreview.innerHTML = previewHTML || "---"; clearPreviewHighlight(); if (simulationState === 'idle' || simulationState === 'finished') { updateButtonStates(); } } catch (error) { console.error("Erro em handleAsciiInput:", error); } }
     function drawOscilloscopeProgressive(transmittedBits = []) { try { ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT); ctx.lineWidth = 0.5; ctx.font = '10px sans-serif'; ctx.fillStyle = COLOR_TEXT; ctx.textAlign = 'start'; ctx.strokeStyle = COLOR_GRID; ctx.beginPath(); ctx.moveTo(PADDING_X, Y_HIGH); ctx.lineTo(CANVAS_WIDTH - PADDING_X, Y_HIGH); ctx.stroke(); ctx.fillText("HIGH (1)", 5, Y_HIGH + 3); ctx.beginPath(); ctx.moveTo(PADDING_X, Y_LOW); ctx.lineTo(CANVAS_WIDTH - PADDING_X, Y_LOW); ctx.stroke(); ctx.fillText("LOW (0)", 5, Y_LOW + 3); if (transmittedBits.length <= 1) { if (transmittedBits.length === 1){ ctx.strokeStyle = COLOR_IDLE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(PADDING_X, Y_HIGH); ctx.lineTo(PADDING_X + BIT_WIDTH_PX, Y_HIGH); ctx.stroke(); } return; } let currentX = PADDING_X; for (let i = 0; i < transmittedBits.length; i++) { if (i >= transmittedBits.length) continue; const bitValue = parseInt(transmittedBits[i]); if (isNaN(bitValue)) continue; const yPos = (bitValue === 1) ? Y_HIGH : Y_LOW; let segmentColor = COLOR_DATA; if (i === 0) { segmentColor = COLOR_IDLE; } else { const bitInFrameIndex = (i - 1) % FRAME_SIZE; if (bitInFrameIndex === 0) segmentColor = COLOR_START; else if (bitInFrameIndex === 9) segmentColor = COLOR_STOP; } ctx.strokeStyle = segmentColor; ctx.lineWidth = 2; ctx.beginPath(); if (i === 0) { ctx.moveTo(currentX, yPos); } else { if (i - 1 < 0 || i - 1 >= transmittedBits.length) continue; const prevBitValue = parseInt(transmittedBits[i-1]); if(isNaN(prevBitValue)) continue; const prevYPos = (prevBitValue === 1) ? Y_HIGH : Y_LOW; ctx.moveTo(currentX, prevYPos); if (yPos !== prevYPos) { ctx.lineTo(currentX, yPos); } } ctx.lineTo(currentX + BIT_WIDTH_PX, yPos); ctx.stroke(); ctx.fillStyle = COLOR_BIT_VALUE; ctx.textAlign = 'center'; ctx.fillText(bitValue.toString(), currentX + BIT_WIDTH_PX / 2, yPos + (bitValue === 1 ? -5 : 15)); currentX += BIT_WIDTH_PX; } } catch(error) { console.error("Erro desenhando osciloscópio:", error); } }

    // --- Função para Inicializar/Resetar a Simulação ---
     function initSimulationState() { console.log("Inicializando simulação..."); try { const chars = asciiInput.value.substring(0, MAX_CHARS).split(''); if (chars.length === 0 || chars[0] === '') { console.log("Falha init: Input vazio."); return false; } binaryStringsToSend = chars.map(char => charToBinary(char)); fullTargetWaveform = ['1']; binaryStringsToSend.forEach((binStr) => { const dataBits_LSB_first = binStr.split('').reverse(); fullTargetWaveform.push('0'); fullTargetWaveform.push(...dataBits_LSB_first); fullTargetWaveform.push('1'); }); currentOscBitIndex = 0; currentReceivedBitsForInterpretation = []; currentDrawnBits = ['1']; clearPreviewHighlight(); clearReceivedHighlight(); receivedDataDiv.innerHTML = "---"; interpretedDataDiv.textContent = "---"; receiverScreen.textContent = ""; senderStateDiv.textContent = t('stateReady'); receiverStateDiv.textContent = t('stateReady'); setWireState(1, t('bitMarkerIdle')); drawOscilloscopeProgressive(currentDrawnBits); console.log("Simulação inicializada. Total de bits:", fullTargetWaveform.length); return true; } catch (error) { console.error("Erro em initSimulationState:", error); return false; } }

    // --- Função para Executar UM Passo da Simulação ---
     function executeStep() { try { if (simulationState === 'finished') { updateButtonStates(); return; } if (simulationState !== 'running' && simulationState !== 'stepping') { return; } clearPreviewHighlight(); currentOscBitIndex++; if (currentOscBitIndex >= fullTargetWaveform.length) { simulationState = 'finished'; setWireState(1, t('bitMarkerIdle')); senderStateDiv.textContent = t('stateFinished'); receiverStateDiv.textContent = t('stateFinished'); clearPreviewHighlight(); clearReceivedHighlight(); updateButtonStates(); return; } let currentCharIndex = 0; let bitInFrame = -1; if (currentOscBitIndex > 0) { currentCharIndex = Math.floor((currentOscBitIndex - 1) / FRAME_SIZE); bitInFrame = (currentOscBitIndex - 1) % FRAME_SIZE; } const displayCharIndex = currentCharIndex + 1; if (bitInFrame === 0) { currentReceivedBitsForInterpretation = []; receivedDataDiv.innerHTML = ""; interpretedDataDiv.textContent = "---"; clearReceivedHighlight(); } if (currentOscBitIndex < 0 || currentOscBitIndex >= fullTargetWaveform.length) { throw new Error("Idx OOB"); } const currentBitValue = parseInt(fullTargetWaveform[currentOscBitIndex]); if (isNaN(currentBitValue)) { throw new Error("Bit inválido"); } let bitLabel = ""; if (bitInFrame === 0) { bitLabel = t('bitMarkerStart'); clearReceivedHighlight(); } else if (bitInFrame >= 1 && bitInFrame <= 8) { const dataBitIndex = bitInFrame - 1; bitLabel = t('bitMarkerData', displayCharIndex, dataBitIndex, currentBitValue); clearReceivedHighlight(); receivedDataDiv.innerHTML = `<span class="${HIGHLIGHT_CLASS_RECEIVED}">${currentBitValue}</span>` + receivedDataDiv.innerHTML; currentReceivedBitsForInterpretation.push(currentBitValue); const previewBitIndex = 8 - bitInFrame; const targetSpanId = `preview-char${currentCharIndex}-bit${previewBitIndex}`; const targetSpan = document.getElementById(targetSpanId); if (targetSpan) { targetSpan.classList.add(HIGHLIGHT_CLASS_PREVIEW); highlightedPreviewSpanElement = targetSpan; } else { console.warn("Span TX não encontrado:", targetSpanId); } } else if (bitInFrame === 9) { bitLabel = t('bitMarkerStop'); clearReceivedHighlight(); } else { bitLabel = t('bitMarkerIdle'); clearReceivedHighlight(); } setWireState(currentBitValue, bitLabel); if (currentOscBitIndex < fullTargetWaveform.length) { currentDrawnBits.push(fullTargetWaveform[currentOscBitIndex]); } drawOscilloscopeProgressive(currentDrawnBits); senderStateDiv.textContent = t('stateRunning', displayCharIndex); receiverStateDiv.textContent = t('stateRunning', displayCharIndex); if (bitInFrame === 9) { const interpretedBinary = currentReceivedBitsForInterpretation.slice().reverse().join(''); if(interpretedBinary.length === 8){ const decimalValue = parseInt(interpretedBinary, 2); let receivedChar = String.fromCharCode(decimalValue); let displayChar = t('interpretationNonPrintable'); if (decimalValue >= 32 && decimalValue <= 126) { displayChar = receivedChar; } else if (decimalValue === 10) { displayChar = '\\n'; } else if (decimalValue === 13) { displayChar = '\\r'; } else { displayChar = `(0x${decimalValue.toString(16)})`; } interpretedDataDiv.textContent = t('interpretationFormat', interpretedBinary, decimalValue, displayChar); receiverScreen.textContent += receivedChar; } else { console.error("Erro de interpretação, bits:", interpretedBinary); interpretedDataDiv.textContent = t('interpretationError'); } clearReceivedHighlight(); } if (currentOscBitIndex >= fullTargetWaveform.length - 1) { simulationState = 'finished'; senderStateDiv.textContent = t('stateFinished'); receiverStateDiv.textContent = t('stateFinished'); clearPreviewHighlight(); clearReceivedHighlight(); } updateButtonStates(); } catch (error) { console.error("Erro CRÍTICO em executeStep:", error); simulationState = 'finished'; senderStateDiv.textContent = "ERRO!"; receiverStateDiv.textContent = "ERRO!"; updateButtonStates(); } }

    // --- Função para Execução Contínua ---
     async function runContinuousSimulation() { console.log("Iniciando execução contínua..."); simulationState = 'running'; updateButtonStates(); try { while (simulationState === 'running') { executeStep(); if (simulationState === 'finished') { console.log("Execução contínua terminada (finished)."); break; } await sleep(BIT_DURATION_MS); } } catch (error) { console.error("Erro CRÍTICO em runContinuousSimulation:", error); simulationState = 'finished'; senderStateDiv.textContent = "ERRO!"; receiverStateDiv.textContent = "ERRO!"; } finally { console.log("Fim de runContinuousSimulation. Estado final:", simulationState); updateButtonStates(); } }

    // --- Event Listeners ---
     asciiInput.addEventListener('input', handleAsciiInput);
     playButton.addEventListener('click', () => { console.log("Botão Play clicado. Estado atual:", simulationState); if (simulationState === 'running') return; if ((simulationState === 'idle' || simulationState === 'finished')) { console.log("Tentando inicializar para Play..."); if(initSimulationState()) { runContinuousSimulation(); } else { console.log("Inicialização falhou, Play não iniciado."); updateButtonStates(); } } });
     stepButton.addEventListener('click', () => { console.log("Botão Step clicado. Estado atual:", simulationState); if (simulationState === 'running') return; if ((simulationState === 'idle' || simulationState === 'finished')) { console.log("Tentando inicializar para Step..."); if (!initSimulationState()) { console.log("Inicialização falhou, Step não executado."); updateButtonStates(); return; } simulationState = 'stepping'; console.log("Estado mudado para stepping após init."); updateButtonStates(); } executeStep(); });
     asciiInput.addEventListener('keypress', (event) => { if (event.key === 'Enter' && (simulationState === 'idle' || simulationState === 'finished')) { event.preventDefault(); if (asciiInput.value.length > 0 && asciiInput.value.length <= MAX_CHARS) { playButton.click(); } } });
     langButtons.forEach(button => { button.addEventListener('click', () => { const lang = button.dataset.lang; if (lang && lang !== currentLang) { setLanguage(lang); handleAsciiInput(); } }); });

    // --- Inicialização da Página ---
    console.log("Inicializando página...");
    try { setLanguage(currentLang); handleAsciiInput(); initSimulationState(); simulationState = 'idle'; updateButtonStates(); console.log("Página inicializada."); }
    catch (error) { console.error("Erro CRÍTICO durante a inicialização:", error); document.body.innerHTML = '<h1 style="color:red;">Erro Crítico na Inicialização</h1><p>Verifique o console (F12).</p>'; }
});