document.addEventListener('DOMContentLoaded', () => {
    // --- Constantes e Variáveis Globais ---
    const NUM_WORDS = 8;
    const NUM_BITS = 8;
    const HEX_REGEX = /^[0-9A-F]{0,2}$/i;
    const HEX_REGEX_COMPLETE = /^[0-9A-F]{2}$/i;

    // --- Estrutura de Traduções (Atualizada) ---
    const translations = {
        pageTitle:           { 'pt-BR': 'Simulador SRAM v1.1 - Volatilidade', 'en-US': 'SRAM Simulator v1.1 - Volatility' }, // v1.1
        mainHeading:         { 'pt-BR': 'Simulador de Memória SRAM (8 Palavras x 8 Bits)', 'en-US': 'SRAM Memory Simulator (8 Words x 8 Bits)' },
        inputHeading:        { 'pt-BR': 'Entrada', 'en-US': 'Input' },
        addressLabel:        { 'pt-BR': 'Endereço (Palavra):', 'en-US': 'Address (Word):' },
        valueLabel:          { 'pt-BR': 'Valor (HEX):', 'en-US': 'Value (HEX):' },
        dataInputTitle:      { 'pt-BR': 'Digite 2 dígitos Hex (0-9, A-F)', 'en-US': 'Enter 2 Hex digits (0-9, A-F)' },
        binaryLabel:         { 'pt-BR': 'Binário:', 'en-US': 'Binary:' },
        writeBtn:            { 'pt-BR': 'ESCREVER', 'en-US': 'WRITE' },
        writeBtnTitle:       { 'pt-BR': 'Escrever valor na palavra selecionada', 'en-US': 'Write value to selected word' },
        selectedAddressLabel:{ 'pt-BR': 'Endereço Selecionado:', 'en-US': 'Selected Address:' },
        addressOptionPrefix: { 'pt-BR': 'Endereço', 'en-US': 'Address' },
        addressSelectorTitle:{ 'pt-BR': 'Selecione o endereço de memória (0-7)', 'en-US': 'Select memory address (0-7)'},
        outputHeading:       { 'pt-BR': 'Saída', 'en-US': 'Output' },
        readBtn:             { 'pt-BR': 'LER', 'en-US': 'READ' },
        readBtnTitle:        { 'pt-BR': 'Ler valor da palavra selecionada para a saída', 'en-US': 'Read value from selected word to output' },
        lastReadLabel:       { 'pt-BR': 'Última Leitura:', 'en-US': 'Last Read:' },
        outputValueLabel:    { 'pt-BR': 'Valor (HEX):', 'en-US': 'Value (HEX):' },
        lastReadIndicatorNone: { 'pt-BR': '(Endereço -)', 'en-US': '(Address -)' },
        lastReadIndicator:   { 'pt-BR': '(Endereço {0})', 'en-US': '(Address {0})' },
        powerSwitchTitle:    { 'pt-BR': 'Ligar/Desligar Energia (Simula Volatilidade SRAM)', 'en-US': 'Toggle Power (Simulates SRAM Volatility)'}, // NOVO
        footerText:          { 'pt-BR': 'Desenvolvido por prof. Afonso Miguel - ', 'en-US': 'Developed by prof. Afonso Miguel - ' },
        footerLinkText:      { 'pt-BR': 'Canal YouTube', 'en-US': 'YouTube Channel' },
        errorWord:           { 'pt-BR': 'Erro', 'en-US': 'Error' },
        statusReady:         { 'pt-BR': 'Simulador SRAM pronto. Endereço {0} selecionado.', 'en-US': 'SRAM Simulator ready. Address {0} selected.' },
        statusAddressSelected:{ 'pt-BR': 'Endereço {0} selecionado.', 'en-US': 'Address {0} selected.' },
        statusWriting:       { 'pt-BR': 'Escrevendo {0} (Bin: {1}) no Endereço {2}...', 'en-US': 'Writing {0} (Bin: {1}) to Address {2}...' },
        statusWriteError:    { 'pt-BR': 'Erro WRITE: Insira 2 dígitos Hex válidos na entrada para escrever no Endereço {0}.', 'en-US': 'WRITE Error: Enter 2 valid Hex digits in input to write to Address {0}.'},
        statusWriteConvError:{ 'pt-BR': 'Erro: Falha na conversão Hex para Binário.', 'en-US': 'Error: Failed to convert Hex to Binary.'},
        statusWriteSuccess:  { 'pt-BR': 'Valor {0} escrito no Endereço {1}.', 'en-US': 'Value {0} written to Address {1}.'},
        statusReading:       { 'pt-BR': 'Leitura Endereço {0}: Bin={1}, HEX={2}', 'en-US': 'Read Address {0}: Bin={1}, HEX={2}' },
        statusReadError:     { 'pt-BR': 'Leitura Endereço {0}: Bin={1}, HEX=Erro', 'en-US': 'Read Address {0}: Bin={1}, HEX=Error' },
        statusReadGenericError: { 'pt-BR': 'Ocorreu um erro inesperado durante a leitura.', 'en-US': 'An unexpected error occurred during reading.'},
        statusPowerOff:      { 'pt-BR': 'Energia desligada. Memória SRAM zerada. Ligue para continuar.', 'en-US': 'Power OFF. SRAM memory cleared. Switch ON to continue.' }, // NOVO (SRAM)
        statusPowerOn:       { 'pt-BR': 'Energia ligada. Simulador SRAM operacional.', 'en-US': 'Power ON. SRAM Simulator operational.' }, // NOVO (SRAM)
        statusInitialLoad:   { 'pt-BR': 'Status: Carregando...', 'en-US': 'Status: Loading...' } // NOVO
    };

    // Referências DOM (Atualizadas)
    const mainContentDiv = document.getElementById('main-content'); // NOVO
    const memoryGridDiv = document.getElementById('memory-grid');
    const dataInput = document.getElementById('dataInput');
    const binaryInputDisplay = document.getElementById('binaryInputDisplay');
    const addressSelector = document.getElementById('addressSelector');
    const writeBtn = document.getElementById('writeBtn');
    const readBtn = document.getElementById('readBtn');
    const hexOutput = document.getElementById('hexOutput');
    const lastReadWordIndicator = document.getElementById('lastReadWordIndicator');
    const statusP = document.getElementById('status');
    const langSelectorDiv = document.getElementById('language-selector');
    const powerSwitch = document.getElementById('powerSwitch'); // NOVO

    // Estado (Atualizado)
    let memoryState = Array(NUM_WORDS).fill(null).map(() => Array(NUM_BITS).fill(0)); // Estado da SRAM (0 ou 1)
    let selectedWordIndex = 0;
    let currentLang = document.documentElement.lang || 'pt-BR';
    let isPoweredOn = true; // NOVO - Começa ligado

    // --- Funções Auxiliares (sem mudanças) ---
    function hexToBin(hexString) {
        if (!HEX_REGEX_COMPLETE.test(hexString)) return null;
        const decimalValue = parseInt(hexString, 16);
        return decimalValue.toString(2).padStart(NUM_BITS, '0');
       }
    function binToHex(binString) {
        // Verifica se a string binária tem exatamente 8 bits (0s e 1s)
        if (!/^[01]{8}$/.test(binString)) {
             console.error(`Invalid binary string for binToHex: "${binString}"`);
             return null; // Retorna null para indicar erro
        }
        const decimalValue = parseInt(binString, 2);
        // Garante que a conversão para Hex tenha sempre 2 dígitos, preenchendo com 0 à esquerda se necessário
        const hexStr = decimalValue.toString(16).toUpperCase().padStart(2, '0');
        return hexStr;
    }
    function formatString(str, ...args) {
        if (!str) return '';
        return str.replace(/{(\d+)}/g, (match, number) => {
            return typeof args[number] !== 'undefined' ? args[number] : match;
        });
    }
    function getTranslation(key, ...args) {
        const langData = translations[key];
        if (langData && langData[currentLang]) {
            let text = langData[currentLang];
            if (args.length > 0) {
                text = formatString(text, ...args);
            }
            return text;
        }
        console.warn(`Missing translation for key: ${key} in lang: ${currentLang}`);
        return `[${key}]`;
    }

     // --- Função de Tradução da UI (adaptada levemente se necessário, mas estrutura principal igual) ---
     function setLanguage(lang) {
        if (!['pt-BR', 'en-US'].includes(lang)) return;
        currentLang = lang;
        document.documentElement.lang = lang;

        // Traduz elementos com data-translate
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.dataset.translate;
            const translation = getTranslation(key);

             // Tratamento específico para rótulos complexos
            if (key === 'lastReadLabel' || key === 'outputValueLabel' || key === 'footerText' || key === 'binaryLabel' || key === 'valueLabel' || key === 'selectedAddressLabel') {
                 let textNodeFound = false;
                 for (let node of element.childNodes) {
                     if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '') {
                         node.nodeValue = translation + (key === 'footerText' ? '' : ' ');
                         textNodeFound = true;
                         break;
                     }
                 }
                 if (!textNodeFound && element.firstChild) {
                      console.warn(`Could not find primary text node for key: ${key}. Using textContent.`);
                       const childrenToKeep = Array.from(element.querySelectorAll('span, strong, code, input, select, a'));
                       element.textContent = translation + (key === 'footerText' ? '' : ' ');
                       childrenToKeep.forEach(child => element.appendChild(child));
                 } else if (!textNodeFound) {
                      element.textContent = translation;
                 }
            }
            // Trata o link do rodapé
            else if (key === 'footerLinkText' && element.tagName === 'A') {
                 element.textContent = translation;
            }
            // Trata outros elementos (botões, títulos, etc.)
            else if (element.id !== 'status') { // Não atualiza status aqui
                 element.textContent = translation;
            }
        });

        // Atualiza atributos title com title-key
        document.querySelectorAll('[title-key]').forEach(element => {
             const titleKey = element.getAttribute('title-key');
             if (titleKey) {
                 element.title = getTranslation(titleKey);
             }
        });

        // Atualiza placeholder
        dataInput.placeholder = (lang === 'pt-BR' ? 'A5' : 'A5');

        // Atualiza opções do select
        const addressOptionPrefix = getTranslation('addressOptionPrefix');
        Array.from(addressSelector.options).forEach(option => {
             option.textContent = `${addressOptionPrefix} ${option.value}`;
        });

        // Atualiza título da página
        document.title = getTranslation('pageTitle');

        // Atualiza indicador de leitura
        const hexVal = hexOutput.textContent;
        const errorWordTranslated = getTranslation('errorWord');
        if (hexVal === '--' || hexVal === errorWordTranslated) {
            lastReadWordIndicator.textContent = getTranslation('lastReadIndicatorNone');
        } else {
            lastReadWordIndicator.textContent = getTranslation('lastReadIndicator', selectedWordIndex);
        }

        // Atualiza status (considerando se está ligado ou desligado)
        const currentStatusKey = statusP.dataset.currentStatusKey || (isPoweredOn ? 'statusReady' : 'statusPowerOff');
        let statusArgs = [];
        try {
             statusArgs = statusP.dataset.statusArgs ? JSON.parse(statusP.dataset.statusArgs) : (isPoweredOn ? [selectedWordIndex] : []);
        } catch (e) {
             console.error("Failed to parse status arguments:", e);
             statusArgs = (isPoweredOn ? [selectedWordIndex] : []);
        }
        updateStatus(currentStatusKey, ...statusArgs);


        // Atualiza flags
        langSelectorDiv.querySelectorAll('.flag').forEach(flag => {
            flag.classList.remove('active');
            if (flag.dataset.lang === lang) {
                flag.classList.add('active');
            }
        });
     }

    // --- Função para atualizar o status com tradução ---
    function updateStatus(key, ...args) {
        if(statusP){
            statusP.textContent = getTranslation(key, ...args);
            statusP.dataset.currentStatusKey = key;
            statusP.dataset.statusArgs = JSON.stringify(args);
        } else {
            console.error("Status paragraph element not found!");
        }
    }

    // --- Funções Principais (Adaptadas para SRAM) ---

    // Gera a grade de memória com células SRAM
    function createMemoryGrid() {
        memoryGridDiv.innerHTML = '';
        addressSelector.innerHTML = '';
        const addressOptionPrefix = getTranslation('addressOptionPrefix'); // Pega prefixo traduzido

        for (let wordIndex = 0; wordIndex < NUM_WORDS; wordIndex++) {
            const option = document.createElement('option');
            option.value = wordIndex;
            option.textContent = `${addressOptionPrefix} ${wordIndex}`; // Define texto já traduzido
            addressSelector.appendChild(option);

            const rowDiv = document.createElement('div');
            rowDiv.className = 'memory-row';
            rowDiv.dataset.wordIndex = wordIndex;

            const addressLabel = document.createElement('span');
            addressLabel.className = 'row-address-label';
            addressLabel.textContent = `${wordIndex}:`;
            rowDiv.appendChild(addressLabel);

            const cellsContainer = document.createElement('div');
            cellsContainer.className = 'word-capacitors'; // Reutiliza classe

            for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
                const cellDiv = document.createElement('div');
                cellDiv.className = 'sram-cell';
                cellDiv.id = `cell-${wordIndex}-${bitIndex}`;
                // Define o conteúdo inicial baseado no memoryState (deve ser 0 na criação)
                cellDiv.textContent = memoryState[wordIndex] ? memoryState[wordIndex][bitIndex] : '0';
                // Aplica classe inicial (deve ser cell-zero)
                cellDiv.classList.add(memoryState[wordIndex] && memoryState[wordIndex][bitIndex] === 1 ? 'cell-one' : 'cell-zero');
                cellsContainer.appendChild(cellDiv);
            }
            rowDiv.appendChild(cellsContainer);
            memoryGridDiv.appendChild(rowDiv);
        }
    }

    // Atualiza display visual das células SRAM (mostra 0 ou 1)
    function updateDisplay() {
        // Verifica se a grade existe
        if (!memoryGridDiv) {
             console.error("Memory grid not found for display update.");
             return;
        }
        for (let wordIndex = 0; wordIndex < NUM_WORDS; wordIndex++) {
             // Verifica se a linha existe no estado
             if (!memoryState[wordIndex]) {
                  console.warn(`Memory state for word ${wordIndex} not found.`);
                  continue; // Pula para próxima linha
             }
             for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
                 const cellDiv = document.getElementById(`cell-${wordIndex}-${bitIndex}`);
                 if (cellDiv) {
                      // Verifica se o bit existe no estado e é número
                      if (typeof memoryState[wordIndex][bitIndex] === 'number') {
                           const value = memoryState[wordIndex][bitIndex];
                           cellDiv.textContent = value; // Define 0 ou 1

                           // Remove classes antigas e adiciona a nova
                           cellDiv.classList.remove('cell-zero', 'cell-one');
                           cellDiv.classList.add(value === 0 ? 'cell-zero' : 'cell-one');
                      } else {
                           // Fallback para estado inválido
                           console.warn(`Invalid memory state at [${wordIndex}][${bitIndex}]`);
                           cellDiv.textContent = '0';
                           cellDiv.classList.remove('cell-one');
                           cellDiv.classList.add('cell-zero');
                      }
                 }
                 /* else {
                      // Log opcional se célula não for encontrada (pode ser comum durante init)
                       console.warn(`Cell div cell-${wordIndex}-${bitIndex} not found.`);
                 }*/
             }
        }
       }


    // --- NOVO: Função para Ligar/Desligar (Adaptada para SRAM) ---
    function togglePower(isOn) {
        isPoweredOn = isOn; // Atualiza o estado global

        if (isOn) {
            // Ligando
            mainContentDiv.classList.remove('power-off');
            // Ao ligar, o status volta para "pronto" mostrando o endereço selecionado
            updateStatus('statusReady', selectedWordIndex);
            // Habilita controles
             dataInput.disabled = false;
             addressSelector.disabled = false;
             writeBtn.disabled = false;
             readBtn.disabled = false;
             // Não há outros controles como refresh ou discharge rate na SRAM
        } else {
            // Desligando
            // Zera o estado da memória SRAM (volatilidade)
            memoryState = Array(NUM_WORDS).fill(null).map(() => Array(NUM_BITS).fill(0));
            updateDisplay(); // Mostra a memória zerada visualmente
            mainContentDiv.classList.add('power-off'); // Aplica estilo de desligado
            updateStatus('statusPowerOff'); // Define status para desligado
            // Limpa a área de saída e o display binário da entrada
             hexOutput.textContent = "--";
             lastReadWordIndicator.textContent = getTranslation('lastReadIndicatorNone');
             binaryInputDisplay.textContent = '--------';
            // Desabilita controles
             dataInput.disabled = true;
             addressSelector.disabled = true;
             writeBtn.disabled = true;
             readBtn.disabled = true;
        }
         // Garante que o título do switch seja atualizado
         if (powerSwitch) {
             powerSwitch.title = getTranslation('powerSwitchTitle');
         }
    }


    // --- Handlers (Atualizados com verificação de energia) ---

    // Handler input HEX
    function handleHexInput() {
         // Embora o input esteja desabilitado via JS e CSS quando desligado,
         // esta verificação é uma segurança adicional, especialmente se
         // o estado pudesse ser alterado por outros meios.
         // if (!isPoweredOn) return; // Pode ser redundante se confiarmos no disable/CSS

        const inputElement = dataInput;
        let hexValue = inputElement.value.toUpperCase();
        hexValue = hexValue.replace(/[^0-9A-F]/g, '');
        if (hexValue.length > 2) {
            hexValue = hexValue.substring(0, 2);
        }
        if (inputElement.value.toUpperCase() !== hexValue) {
            const start = inputElement.selectionStart;
            const end = inputElement.selectionEnd;
            inputElement.value = hexValue;
            inputElement.setSelectionRange(start, end);
        }

        if (hexValue.length === 2) {
            const binaryValue = hexToBin(hexValue);
            binaryInputDisplay.textContent = binaryValue || getTranslation('errorWord');
        } else {
            binaryInputDisplay.textContent = '--------';
        }
    }

    // Handler mudança de endereço
    function handleAddressChange() {
        if (!isPoweredOn) return; // Segurança

        const newIndex = parseInt(addressSelector.value, 10);
        const previousSelectedRow = memoryGridDiv.querySelector('.memory-row.selected-word');
        if (previousSelectedRow) {
            previousSelectedRow.classList.remove('selected-word');
        }
        const newSelectedRow = memoryGridDiv.querySelector(`.memory-row[data-word-index="${newIndex}"]`);
        if (newSelectedRow) {
            newSelectedRow.classList.add('selected-word');
        } else {
             console.error(`Memory row with index ${newIndex} not found.`);
        }

        selectedWordIndex = newIndex;
        // Ao mudar endereço, se estiver ligado, o status deve indicar isso
        if (isPoweredOn) { // Verifica se está ligado antes de atualizar status
             updateStatus('statusAddressSelected', selectedWordIndex);
        }


        // Limpa saída ao mudar endereço
        hexOutput.textContent = "--";
        lastReadWordIndicator.textContent = getTranslation('lastReadIndicator', selectedWordIndex); // Atualiza indicador
    }

    // Handler WRITE (Simplificado para SRAM)
    function handleWrite() {
        if (!isPoweredOn) return; // Segurança

        const currentHexValue = dataInput.value.toUpperCase();
        if (!HEX_REGEX_COMPLETE.test(currentHexValue)) {
            updateStatus('statusWriteError', selectedWordIndex);
            dataInput.focus();
            return;
        }
        const binaryData = hexToBin(currentHexValue);
        if (!binaryData) {
            updateStatus('statusWriteConvError');
            console.error(`Hex to Binary conversion failed unexpectedly for: ${currentHexValue}`);
            return;
        }

        // Verifica se o endereço selecionado é válido antes de escrever
        if (selectedWordIndex < 0 || selectedWordIndex >= NUM_WORDS || !memoryState[selectedWordIndex]) {
             console.error(`Invalid selectedWordIndex ${selectedWordIndex} during WRITE.`);
             updateStatus('statusWriteError', selectedWordIndex); // Usar erro genérico de escrita
             return;
        }

        updateStatus('statusWriting', currentHexValue, binaryData, selectedWordIndex);
        for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
            memoryState[selectedWordIndex][bitIndex] = parseInt(binaryData[bitIndex], 10);
        }
        updateDisplay(); // Atualiza a visualização
        // SEM descarga na SRAM

        // Atualiza status para sucesso (após pequeno delay opcional para feedback)
        setTimeout(() => {
             if (isPoweredOn) { // Re-verifica caso desligue rápido
                  updateStatus('statusWriteSuccess', currentHexValue, selectedWordIndex);
             }
        }, 50);
    }

    // Handler READ (Simplificado para SRAM)
    function handleRead() {
        if (!isPoweredOn) return; // Segurança

        try {
            // Validação do índice selecionado
            if (selectedWordIndex < 0 || selectedWordIndex >= NUM_WORDS || !memoryState[selectedWordIndex]) {
                console.error(`Invalid selectedWordIndex for READ: ${selectedWordIndex}`);
                updateStatus('statusReadGenericError');
                hexOutput.textContent = getTranslation('errorWord');
                lastReadWordIndicator.textContent = getTranslation('lastReadIndicatorNone');
                return;
            }

            let binaryReadValue = '';
            const wordData = memoryState[selectedWordIndex];

            // Lê diretamente 0 ou 1 do estado da memória
            for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
                if (typeof wordData[bitIndex] === 'number') {
                    binaryReadValue += wordData[bitIndex]; // Adiciona 0 ou 1
                } else {
                    console.error(`Error reading memoryState[${selectedWordIndex}][${bitIndex}] during READ.`);
                    binaryReadValue += '0'; // Fallback
                }
            }

            const hexReadValue = binToHex(binaryReadValue);

            // Atualiza a área de saída
            if (hexOutput) {
                hexOutput.textContent = hexReadValue !== null ? hexReadValue : getTranslation('errorWord');
            } else { console.error("Element 'hexOutput' not found!"); }

            // Atualiza o indicador de endereço lido
            if (lastReadWordIndicator) {
                lastReadWordIndicator.textContent = getTranslation('lastReadIndicator', selectedWordIndex);
            } else { console.error("Element 'lastReadWordIndicator' not found!"); }

            // Atualiza o status
            if (hexReadValue !== null) {
                updateStatus('statusReading', selectedWordIndex, binaryReadValue, hexReadValue);
            } else {
                updateStatus('statusReadError', selectedWordIndex, binaryReadValue);
            }

        } catch (error) {
            console.error("Error during handleRead:", error);
            updateStatus('statusReadGenericError');
            if (hexOutput) hexOutput.textContent = getTranslation('errorWord');
             if (lastReadWordIndicator) lastReadWordIndicator.textContent = getTranslation('lastReadIndicatorNone');
        }
    }


    // --- Inicialização ---
    function initializeSimulator() {
        console.log("Initializing SRAM Simulator...");

        // Define idioma inicial (antes de criar a grade)
        const browserLang = navigator.language || navigator.userLanguage;
        currentLang = browserLang.startsWith('en') ? 'en-US' : 'pt-BR';
        setLanguage(currentLang); // Aplica traduções

        // Cria a grade visual (com textos no idioma correto)
        createMemoryGrid();

        // Define estado inicial
        selectedWordIndex = 0;
        addressSelector.value = selectedWordIndex;
        isPoweredOn = powerSwitch.checked; // Sincroniza com HTML

        // Aplica seleção inicial e status (considerando energia)
        handleAddressChange();

        // Atualiza display inicial (mostra memória zerada)
        updateDisplay();

        // Aplica estado de energia inicial (liga/desliga visualmente e status)
        // Chamada no final para garantir que todos os elementos existem
        togglePower(isPoweredOn);

        console.log("SRAM Simulator Initialized.");
    }


    // --- Event Listeners ---
    addressSelector.addEventListener('change', handleAddressChange);
    dataInput.addEventListener('input', handleHexInput);
    writeBtn.addEventListener('click', handleWrite);
    readBtn.addEventListener('click', handleRead);
    powerSwitch.addEventListener('change', (event) => { // Listener para o interruptor
        togglePower(event.target.checked);
    });

    // Listeners para as bandeiras de idioma
    langSelectorDiv.querySelectorAll('.flag').forEach(flag => {
        flag.addEventListener('click', (event) => {
            const newLang = event.target.dataset.lang;
            if (newLang !== currentLang) {
                setLanguage(newLang);
            }
        });
    });

    // --- Inicia o Simulador ---
    initializeSimulator();

}); // Fim do DOMContentLoaded