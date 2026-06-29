document.addEventListener('DOMContentLoaded', () => {
    // --- Constantes e Variáveis Globais ---
    const NUM_WORDS = 8;
    const NUM_BITS = 8;
    const HEX_REGEX = /^[0-9A-F]{0,2}$/i;
    const HEX_REGEX_COMPLETE = /^[0-9A-F]{2}$/i;

    // --- Estrutura de Traduções (Atualizada) ---
    const translations = {
        pageTitle:           { 'pt-BR': 'Simulador ROM/PROM v7.7 - Energia', 'en-US': 'ROM/PROM Simulator v7.7 - Power' }, // v7.7
        mainHeading:         { 'pt-BR': 'Simulador de Memória ROM / PROM', 'en-US': 'ROM / PROM Memory Simulator' },
        selectedAddressLabel:{ 'pt-BR': 'Endereço Selecionado:', 'en-US': 'Selected Address:' },
        addressOptionPrefix: { 'pt-BR': 'Endereço', 'en-US': 'Address' },
        addressSelectorTitle:{ 'pt-BR': 'Selecione o endereço de memória (0-7) para Leitura', 'en-US': 'Select memory address (0-7) for Reading'},
        quickProgramBtnTitle:{ 'pt-BR': 'Abrir painel para programar a memória PROM', 'en-US': 'Open panel to program PROM memory'}, // NOVO title-key
        outputHeading:       { 'pt-BR': 'Saída', 'en-US': 'Output' },
        readBtn:             { 'pt-BR': 'LER', 'en-US': 'READ' },
        readBtnTitle:        { 'pt-BR': 'Ler valor da palavra selecionada', 'en-US': 'Read value from selected word' },
        lastReadLabel:       { 'pt-BR': 'Última Leitura:', 'en-US': 'Last Read:' },
        outputValueLabel:    { 'pt-BR': 'Valor (HEX):', 'en-US': 'Value (HEX):' },
        lastReadIndicatorNone: { 'pt-BR': '(Endereço -)', 'en-US': '(Address -)' },
        lastReadIndicator:   { 'pt-BR': '(Endereço {0})', 'en-US': '(Address {0})' },
        programmerTitle:     { 'pt-BR': 'Programar Memória PROM', 'en-US': 'Program PROM Memory' },
        programmerInputLabel:{ 'pt-BR': 'End. {0}:', 'en-US': 'Addr {0}:' },
        programBtn:          { 'pt-BR': 'PROGRAMAR', 'en-US': 'PROGRAM' },
        closeBtn:            { 'pt-BR': 'Fechar', 'en-US': 'Close' },
        progStatusValidating:{ 'pt-BR': 'Validando entradas...', 'en-US': 'Validating inputs...' },
        progStatusErrorInput:{ 'pt-BR': 'Erro: Verifique os valores Hex (00-FF) em todos os endereços.', 'en-US': 'Error: Check Hex values (00-FF) for all addresses.' },
        progStatusProgramming: { 'pt-BR': 'Programando memória...', 'en-US': 'Programming memory...' },
        progStatusSuccess:   { 'pt-BR': 'Memória programada com sucesso!', 'en-US': 'Memory programmed successfully!' },
        powerSwitchTitle:    { 'pt-BR': 'Ligar/Desligar Energia (Não afeta dados da ROM)', 'en-US': 'Toggle Power (Does not affect ROM data)'}, // NOVO
        footerText:          { 'pt-BR': 'Desenvolvido por prof. Afonso Miguel - ', 'en-US': 'Developed by prof. Afonso Miguel - ' },
        footerLinkText:      { 'pt-BR': 'Canal YouTube', 'en-US': 'YouTube Channel' },
        errorWord:           { 'pt-BR': 'Erro', 'en-US': 'Error' },
        statusReady:         { 'pt-BR': 'Memória ROM/PROM pronta. Endereço {0} selecionado para leitura.', 'en-US': 'ROM/PROM Memory ready. Address {0} selected for reading.' },
        statusAddressSelected:{ 'pt-BR': 'Endereço {0} selecionado.', 'en-US': 'Address {0} selected.' },
        statusWriteConvError:{ 'pt-BR': 'Erro: Falha na conversão Hex para Binário.', 'en-US': 'Error: Failed to convert Hex to Binary.'},
        statusReading:       { 'pt-BR': 'Leitura Endereço {0}: Bin={1}, HEX={2}', 'en-US': 'Read Address {0}: Bin={1}, HEX={2}' },
        statusReadError:     { 'pt-BR': 'Leitura Endereço {0}: Bin={1}, HEX=Erro', 'en-US': 'Read Address {0}: Bin={1}, HEX=Error' },
        statusReadGenericError: { 'pt-BR': 'Ocorreu um erro inesperado durante a leitura.', 'en-US': 'An unexpected error occurred during reading.'},
        statusPowerOff_ROM:  { 'pt-BR': 'Energia desligada. Funções inativas. Dados da ROM permanecem.', 'en-US': 'Power OFF. Functions inactive. ROM data persists.' }, // NOVO (ROM)
        statusPowerOn:       { 'pt-BR': 'Energia ligada. Simulador ROM/PROM operacional.', 'en-US': 'Power ON. ROM/PROM Simulator operational.' }, // NOVO
        statusInitialLoad:   { 'pt-BR': 'Status: Carregando...', 'en-US': 'Status: Loading...' } // NOVO
    };

    // Referências DOM (Atualizadas)
    const mainContentDiv = document.getElementById('main-content'); // NOVO
    const memoryGridDiv = document.getElementById('memory-grid');
    const addressSelector = document.getElementById('addressSelector');
    const readBtn = document.getElementById('readBtn');
    const hexOutput = document.getElementById('hexOutput');
    const lastReadWordIndicator = document.getElementById('lastReadWordIndicator');
    const statusP = document.getElementById('status');
    const langSelectorDiv = document.getElementById('language-selector');
    const programmerPanel = document.getElementById('programmer-panel');
    const programmerInputsContainer = document.getElementById('programmer-inputs');
    const programBtn = document.getElementById('programBtn');
    const closeProgrammerBtn = document.getElementById('closeProgrammerBtn');
    const programmerStatusP = document.getElementById('programmer-status');
    const quickProgramBtn = document.getElementById('quickProgramBtn');
    const powerSwitch = document.getElementById('powerSwitch'); // NOVO

    // Estado (Atualizado)
    // ROM inicia com '1's (estado virgem PROM) ou com dados já programados
    let memoryState = Array(NUM_WORDS).fill(null).map(() => Array(NUM_BITS).fill(1));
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
        if (!/^[01]{8}$/.test(binString)) { return null; }
        const decimalValue = parseInt(binString, 2);
        return decimalValue.toString(16).toUpperCase().padStart(2, '0');
    }
    function formatString(str, ...args) {
        if (!str) return '';
        return str.replace(/{(\d+)}/g, (match, number) => {
            return typeof args[number] !== 'undefined' ? args[number] : match;
        });
    }
    function getTranslation(key, ...args) {
        if (!translations) { console.error("Objeto 'translations' não definido!"); return `[${key}]`; }
        const langData = translations[key];
        if (langData && typeof langData === 'object' && langData[currentLang] !== undefined) {
            let text = langData[currentLang];
            if (args.length > 0) { text = formatString(text, ...args); }
            return text;
        }
        console.warn(`Translation not found for key: "${key}" in lang: "${currentLang}"`);
        return `[${key}]`;
    }

    // --- Função de Tradução da UI (praticamente igual) ---
    function setLanguage(lang) {
        // ... (código da função setLanguage da SRAM/DRAM pode ser copiado aqui,
        // ele já lida com os elementos existentes e novos atributos title-key) ...
        // Garantir que o title do quickProgramBtn seja traduzido
         if (!['pt-BR', 'en-US'].includes(lang)) return;
        currentLang = lang;
        document.documentElement.lang = lang;

        try {
            // 1. Atualiza elementos com data-translate
            document.querySelectorAll('[data-translate]').forEach(element => {
                 // (Mesma lógica interna de tratamento de nós filhos da SRAM/DRAM)
                 const key = element.dataset.translate;
                 const translation = getTranslation(key);

                 if (key === 'lastReadLabel' || key === 'outputValueLabel' || key === 'footerText' || key === 'selectedAddressLabel') {
                     let textNodeFound = false;
                     for (let node of element.childNodes) {
                         if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '') {
                             node.nodeValue = translation + (key === 'footerText' ? '' : ' ');
                             textNodeFound = true;
                             break;
                         }
                     }
                      if (!textNodeFound && element.firstChild) {
                          const childrenToKeep = Array.from(element.querySelectorAll('span, strong, select, a'));
                          element.textContent = translation + (key === 'footerText' ? '' : ' ');
                          childrenToKeep.forEach(child => element.appendChild(child));
                      } else if (!textNodeFound) {
                          element.textContent = translation;
                      }
                 } else if (key === 'footerLinkText' && element.tagName === 'A') {
                     element.textContent = translation;
                 } else if (element.id !== 'status') {
                     element.textContent = translation;
                 }
            });

            // 2. Atualiza atributos title com title-key
            document.querySelectorAll('[title-key]').forEach(element => {
                const titleKey = element.dataset.titleKey || element.getAttribute('title-key');
                if (titleKey) element.title = getTranslation(titleKey);
            });

            // 3. Atualiza opções do select
            const addressOptionPrefix = getTranslation('addressOptionPrefix');
            if (addressSelector) {
                Array.from(addressSelector.options).forEach(option => {
                    if (option) option.textContent = `${addressOptionPrefix} ${option.value}`;
                });
            }

            // 4. Atualiza título da página
            document.title = getTranslation('pageTitle');

            // 5. Atualiza indicador de leitura
            if (hexOutput && lastReadWordIndicator) {
                const hexVal = hexOutput.textContent;
                if (hexVal === '--' || hexVal === getTranslation('errorWord')) {
                    lastReadWordIndicator.textContent = getTranslation('lastReadIndicatorNone');
                } else {
                     lastReadWordIndicator.textContent = getTranslation('lastReadIndicator', selectedWordIndex);
                }
            }

            // 6. Atualiza labels do programador (se painel já foi criado)
            if (programmerInputsContainer && programmerInputsContainer.children.length > 0) {
                programmerInputsContainer.querySelectorAll('label.programmer-input-label').forEach((label) => {
                    const forAttr = label.htmlFor;
                    const index = forAttr ? parseInt(forAttr.split('-').pop(), 10) : -1;
                    if (index !== -1) label.textContent = getTranslation('programmerInputLabel', index);
                });
            }

            // 7. Atualiza status (considerando energia)
            if (statusP) {
                const currentStatusKey = statusP.dataset.currentStatusKey || (isPoweredOn ? 'statusReady' : 'statusPowerOff_ROM'); // Usa chave ROM
                let statusArgs = [];
                 try {
                     statusArgs = statusP.dataset.statusArgs ? JSON.parse(statusP.dataset.statusArgs) : (isPoweredOn ? [selectedWordIndex] : []);
                 } catch(e) { statusArgs = (isPoweredOn ? [selectedWordIndex] : []);}
                 updateStatus(currentStatusKey, ...statusArgs);
            }


            // 8. Atualiza flags
            if (langSelectorDiv) {
                langSelectorDiv.querySelectorAll('.flag').forEach(flag => {
                    flag.classList.remove('active');
                    if (flag.dataset.lang === lang) flag.classList.add('active');
                });
            }

        } catch (error) {
             console.error("!!! CRITICAL ERROR in setLanguage:", error);
             if (statusP) statusP.textContent = "Erro ao atualizar idioma!";
        }
    }

    // --- Função para atualizar o status com tradução ---
    function updateStatus(key, ...args) {
        if (statusP) {
            try {
                statusP.textContent = getTranslation(key, ...args);
                statusP.dataset.currentStatusKey = key;
                statusP.dataset.statusArgs = JSON.stringify(args);
            } catch (error) {
                console.error(`Error updating status with key ${key}:`, error);
                statusP.textContent = "Erro ao atualizar status.";
            }
        }
    }

    // --- Funções Principais (sem mudanças lógicas internas) ---
    function createMemoryGrid() { /* ... (igual à versão anterior) ... */
        try {
             memoryGridDiv.innerHTML = '';
             if (!addressSelector) { console.error("Address selector not found during grid creation."); return; }
             addressSelector.innerHTML = '';
             const addressOptionPrefix = getTranslation('addressOptionPrefix');
             for (let wordIndex = 0; wordIndex < NUM_WORDS; wordIndex++) {
                 const option = document.createElement('option'); option.value = wordIndex; option.textContent = `${addressOptionPrefix} ${wordIndex}`; addressSelector.appendChild(option);
                 const rowDiv = document.createElement('div'); rowDiv.className = 'memory-row'; rowDiv.dataset.wordIndex = wordIndex;
                 const addressLabel = document.createElement('span'); addressLabel.className = 'row-address-label'; addressLabel.textContent = `${wordIndex}:`; rowDiv.appendChild(addressLabel);
                 const cellsContainer = document.createElement('div'); cellsContainer.className = 'word-capacitors';
                 for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
                     const cellDiv = document.createElement('div'); cellDiv.className = 'sram-cell'; cellDiv.id = `cell-${wordIndex}-${bitIndex}`;
                     cellsContainer.appendChild(cellDiv);
                 }
                 rowDiv.appendChild(cellsContainer); memoryGridDiv.appendChild(rowDiv);
             }
         } catch(error) {
             console.error("Error in createMemoryGrid:", error);
         }
     }
    function updateDisplay() { /* ... (igual à versão anterior) ... */
         try {
             for (let wordIndex = 0; wordIndex < NUM_WORDS; wordIndex++) {
                 for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
                     const cellDiv = document.getElementById(`cell-${wordIndex}-${bitIndex}`);
                     if (cellDiv) {
                         const value = (memoryState && memoryState[wordIndex] && typeof memoryState[wordIndex][bitIndex] === 'number') ? memoryState[wordIndex][bitIndex] : 1; // Default para 1 se inválido
                         cellDiv.textContent = value;
                         cellDiv.classList.remove('cell-zero', 'cell-one');
                         cellDiv.classList.add(value === 0 ? 'cell-zero' : 'cell-one');
                     }
                 }
             }
         } catch(error) {
             console.error("Error in updateDisplay:", error);
         }
     }
    function createProgrammerInputs() { /* ... (igual à versão anterior) ... */
         try {
             if (!programmerInputsContainer) { console.error("Programmer inputs container not found."); return; }
             programmerInputsContainer.innerHTML = '';
             const labelPrefix = getTranslation('programmerInputLabel', '{0}'); // Pega o formato da label

             for (let i = 0; i < NUM_WORDS; i++) {
                 const groupDiv = document.createElement('div'); groupDiv.className = 'programmer-input-group';
                 const label = document.createElement('label'); label.htmlFor = `prog-in-${i}`; label.className = 'programmer-input-label';
                 // Usa formatString (ou getTranslation diretamente) para inserir o índice
                 label.textContent = formatString(labelPrefix, i);

                 const input = document.createElement('input'); input.type = 'text'; input.id = `prog-in-${i}`; input.className = 'programmer-input'; input.dataset.address = i; input.maxLength = 2; input.placeholder = 'FF';

                 // Calcula valor atual para preencher o input
                 const currentBinary = (memoryState[i] || Array(NUM_BITS).fill(1)).join('');
                 const currentHex = binToHex(currentBinary);
                 input.value = currentHex || 'FF'; // Usa FF como fallback

                 groupDiv.appendChild(label); groupDiv.appendChild(input);
                 programmerInputsContainer.appendChild(groupDiv);
             }
         } catch (error) { console.error("Error in createProgrammerInputs:", error); }
    }
    function hideProgrammerPanel() { /* ... (igual à versão anterior) ... */
        if (programmerPanel) programmerPanel.classList.remove('visible');
    }
    // Modificado para verificar energia
    function showProgrammerPanel() {
         if (!isPoweredOn) return; // Impede abrir se desligado
         try {
             if (!programmerPanel) { console.error("Programmer panel not found."); return; }
             createProgrammerInputs();
             if (programmerStatusP) programmerStatusP.textContent = ''; // Limpa status anterior
             programmerPanel.classList.add('visible');
         } catch (error) { console.error("Error in showProgrammerPanel:", error); }
     }
    function handleProgramMemory() { /* ... (igual à versão anterior, exceto que não precisa verificar energia pois showProgrammerPanel já faz) ... */
        try {
             if (!programmerInputsContainer || !programmerStatusP) { console.error("Programmer panel elements missing."); return; }

             programmerStatusP.textContent = getTranslation('progStatusValidating'); programmerStatusP.style.color = '#6c757d';
             const inputs = programmerInputsContainer.querySelectorAll('.programmer-input');
             let allValid = true; const newValuesBin = [];
             if (inputs.length !== NUM_WORDS) {
                 console.error(`Expected ${NUM_WORDS} programmer inputs, found ${inputs.length}`);
                 allValid = false;
             }

             inputs.forEach(input => {
                 const hexValue = input.value.toUpperCase(); input.classList.remove('invalid');
                 if (!HEX_REGEX_COMPLETE.test(hexValue)) { allValid = false; input.classList.add('invalid'); }
                 else {
                     const binaryData = hexToBin(hexValue);
                     if (!binaryData) { allValid = false; input.classList.add('invalid'); }
                     else {
                         const address = parseInt(input.dataset.address, 10);
                         if(!isNaN(address) && address >= 0 && address < NUM_WORDS) {
                              // Converte a string binária '0101...' para array de números [0, 1, 0, 1, ...]
                              newValuesBin[address] = binaryData.split('').map(Number);
                         } else {
                              allValid = false; // Endereço inválido no dataset
                              console.error(`Invalid address in dataset for input: ${input.id}`);
                         }
                     }
                 }
             });


             if (!allValid) { programmerStatusP.textContent = getTranslation('progStatusErrorInput'); programmerStatusP.style.color = '#dc3545'; return; }

             programmerStatusP.textContent = getTranslation('progStatusProgramming'); programmerStatusP.style.color = '#007bff';

             // ATUALIZA O ESTADO DA MEMÓRIA
             memoryState = [...newValuesBin]; // Copia os novos valores para o estado principal

             updateDisplay(); // Atualiza a grade principal
             programmerStatusP.textContent = getTranslation('progStatusSuccess'); programmerStatusP.style.color = '#28a745';

             // Opcional: Atualizar saída após programar? Pode ser útil.
             handleAddressChange(); // Garante que o endereço selecionado ainda esteja destacado
             handleRead(); // Lê e mostra o valor recém-programado para o endereço selecionado

             setTimeout(hideProgrammerPanel, 1500); // Esconde o painel após sucesso
         } catch(error) {
             console.error("Error in handleProgramMemory:", error);
             if(programmerStatusP) { programmerStatusP.textContent = "Erro inesperado ao programar."; programmerStatusP.style.color = '#dc3545';}
         }
     }


    // --- NOVO: Função para Ligar/Desligar (Adaptada para ROM) ---
    function togglePower(isOn) {
        isPoweredOn = isOn; // Atualiza o estado global

        if (isOn) {
            // Ligando
            mainContentDiv.classList.remove('power-off');
            updateStatus('statusPowerOn'); // Status de ligado
            // Habilita controles interativos dentro do main-content
            if (addressSelector) addressSelector.disabled = false;
            if (readBtn) readBtn.disabled = false;
            if (quickProgramBtn) quickProgramBtn.disabled = false;

        } else {
            // Desligando
            mainContentDiv.classList.add('power-off'); // Aplica estilo de desligado
            // FECHA o painel de programação se estiver aberto
            if (programmerPanel && programmerPanel.classList.contains('visible')) {
                 hideProgrammerPanel();
            }
            updateStatus('statusPowerOff_ROM'); // Status específico de ROM desligada
            // NÃO ZERA memoryState na ROM
            // NÃO chama updateDisplay() - a memória visual permanece
            // Limpa a área de saída
            if (hexOutput) hexOutput.textContent = "--";
            if (lastReadWordIndicator) lastReadWordIndicator.textContent = getTranslation('lastReadIndicatorNone');
            // Desabilita controles interativos dentro do main-content
            if (addressSelector) addressSelector.disabled = true;
            if (readBtn) readBtn.disabled = true;
            if (quickProgramBtn) quickProgramBtn.disabled = true;

            // Poderia desabilitar botões dentro do painel programador aqui também,
            // mas escondê-lo é mais eficaz.
        }
        // Atualiza tooltip do switch
         if (powerSwitch) {
             powerSwitch.title = getTranslation('powerSwitchTitle');
         }
    }


    // --- Handlers com Verificação de Energia ---
    function handleAddressChange() {
         if (!isPoweredOn) return; // Verifica energia
         try {
             if (!addressSelector) { console.error("Address selector not found."); return; }
             const newIndex = parseInt(addressSelector.value, 10);
             if (isNaN(newIndex)) return;

             const previousSelectedRow = memoryGridDiv.querySelector('.memory-row.selected-word');
             if (previousSelectedRow) previousSelectedRow.classList.remove('selected-word');
             const newSelectedRow = memoryGridDiv.querySelector(`.memory-row[data-word-index="${newIndex}"]`);
             if (newSelectedRow) newSelectedRow.classList.add('selected-word');

             selectedWordIndex = newIndex;
             updateStatus('statusAddressSelected', selectedWordIndex); // Atualiza status normal

             if(hexOutput) hexOutput.textContent = "--"; // Limpa saída
             if(lastReadWordIndicator) lastReadWordIndicator.textContent = getTranslation('lastReadIndicator', selectedWordIndex); // Atualiza indicador
         } catch(error) {
             console.error("Error in handleAddressChange:", error);
         }
     }

    function handleRead() {
         if (!isPoweredOn) return; // Verifica energia
         try {
             let binaryReadValue = '';
             if (selectedWordIndex < 0 || selectedWordIndex >= NUM_WORDS || !memoryState[selectedWordIndex]) {
                 console.error(`Invalid selectedWordIndex for READ: ${selectedWordIndex}`);
                 updateStatus('statusReadGenericError');
                 if (hexOutput) hexOutput.textContent = getTranslation('errorWord');
                 if (lastReadWordIndicator) lastReadWordIndicator.textContent = getTranslation('lastReadIndicatorNone');
                 return;
             }
             // Lê do memoryState
             for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
                  binaryReadValue += (typeof memoryState[selectedWordIndex][bitIndex] === 'number') ? memoryState[selectedWordIndex][bitIndex] : '1'; // Default 1 para ROM
             }

             const hexReadValue = binToHex(binaryReadValue);
             if (hexOutput) hexOutput.textContent = hexReadValue !== null ? hexReadValue : getTranslation('errorWord');
             if (lastReadWordIndicator) lastReadWordIndicator.textContent = getTranslation('lastReadIndicator', selectedWordIndex);

             if (hexReadValue !== null) updateStatus('statusReading', selectedWordIndex, binaryReadValue, hexReadValue);
             else updateStatus('statusReadError', selectedWordIndex, binaryReadValue);
         } catch (error) {
             console.error("Error during handleRead:", error);
             updateStatus('statusReadGenericError');
         }
     }


    // --- Inicialização ---
    function initializeSimulator() {
         console.log("Initializing ROM/PROM Simulator...");
         try {
             // Define idioma inicial
             const browserLang = navigator.language || navigator.userLanguage;
             currentLang = browserLang.startsWith('en') ? 'en-US' : 'pt-BR';
             setLanguage(currentLang); // Aplica traduções

             // Cria grade e preenche select
             createMemoryGrid();

             // Define estado inicial
             if (addressSelector) {
                 selectedWordIndex = 0;
                 addressSelector.value = selectedWordIndex;
             } else { console.error("Address selector not found during init!"); }

             isPoweredOn = powerSwitch ? powerSwitch.checked : true; // Sincroniza com HTML

             // Aplica seleção inicial
             handleAddressChange(); // Marca linha 0

             // Mostra estado inicial da memória (tudo 1s por padrão)
             updateDisplay();

             // Aplica estado de energia inicial (liga/desliga visualmente e status)
             togglePower(isPoweredOn);

             console.log("ROM/PROM Initialization complete.");

         } catch (error) {
             console.error("Error during initialization:", error);
             if(statusP) statusP.textContent = "ERRO FATAL NA INICIALIZAÇÃO!";
         }
     }


    // --- Event Listeners ---
    if (addressSelector) addressSelector.addEventListener('change', handleAddressChange);
    if (readBtn) readBtn.addEventListener('click', handleRead);
    if (quickProgramBtn) quickProgramBtn.addEventListener('click', showProgrammerPanel);
    if (programBtn) programBtn.addEventListener('click', handleProgramMemory);
    if (closeProgrammerBtn) closeProgrammerBtn.addEventListener('click', hideProgrammerPanel);
    if (powerSwitch) powerSwitch.addEventListener('change', (event) => { // Listener para o interruptor
        togglePower(event.target.checked);
    });

    // Listeners para as bandeiras de idioma
    if (langSelectorDiv) {
        langSelectorDiv.querySelectorAll('.flag').forEach(flag => {
            flag.addEventListener('click', (event) => {
                try {
                    const newLang = event.target.dataset.lang;
                    if (newLang !== currentLang) { setLanguage(newLang); }
                } catch(error) { console.error("Error changing language:", error); }
            });
        });
    }

    // --- Inicia o Simulador ---
    initializeSimulator();

}); // Fim do DOMContentLoaded