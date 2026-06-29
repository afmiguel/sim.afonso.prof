document.addEventListener('DOMContentLoaded', () => {
    // --- Constantes e Variáveis Globais ---
    const NUM_WORDS = 8;
    const NUM_BITS = 8;
    const REFRESH_THRESHOLD = 1 / 3;
    const DISCHARGE_INTERVAL_MS = 100;
    const HEX_REGEX = /^[0-9A-F]{0,2}$/i;
    const HEX_REGEX_COMPLETE = /^[0-9A-F]{2}$/i;

    // --- Estrutura de Traduções (Atualizada) ---
    const translations = {
        pageTitle:           { 'pt-BR': 'Simulador DRAM v7.3 - Volatilidade', 'en-US': 'DRAM Simulator v7.3 - Volatility' }, // v7.3
        mainHeading:         { 'pt-BR': 'Simulador de Memória DRAM (8 Palavras x 8 Bits)', 'en-US': 'DRAM Memory Simulator (8 Words x 8 Bits)' },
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
        toggleDischargeBtnTitle: { 'pt-BR': 'Mostrar/Ocultar controle de descarga', 'en-US': 'Show/Hide discharge control' },
        refreshBtn:          { 'pt-BR': 'REFRESH GLOBAL', 'en-US': 'GLOBAL REFRESH' },
        refreshBtnTitle:     { 'pt-BR': 'Atualizar todas as 64 células', 'en-US': 'Refresh all 64 cells' },
        outputHeading:       { 'pt-BR': 'Saída', 'en-US': 'Output' },
        readBtn:             { 'pt-BR': 'LER', 'en-US': 'READ' },
        readBtnTitle:        { 'pt-BR': 'Ler valor da palavra selecionada para a saída', 'en-US': 'Read value from selected word to output' },
        lastReadLabel:       { 'pt-BR': 'Última Leitura:', 'en-US': 'Last Read:' },
        outputValueLabel:    { 'pt-BR': 'Valor (HEX):', 'en-US': 'Value (HEX):' },
        lastReadIndicatorNone: { 'pt-BR': '(Endereço -)', 'en-US': '(Address -)' },
        lastReadIndicator:   { 'pt-BR': '(Endereço {0})', 'en-US': '(Address {0})' },
        dischargeRateLabel:  { 'pt-BR': 'Taxa de Descarga:', 'en-US': 'Discharge Rate:'},
        powerSwitchTitle:    { 'pt-BR': 'Ligar/Desligar Energia (Simula Volatilidade)', 'en-US': 'Toggle Power (Simulates Volatility)'}, // NOVO
        footerText:          { 'pt-BR': 'Desenvolvido por prof. Afonso Miguel - ', 'en-US': 'Developed by prof. Afonso Miguel - ' },
        footerLinkText:      { 'pt-BR': 'Canal YouTube', 'en-US': 'YouTube Channel' },
        errorWord:           { 'pt-BR': 'Erro', 'en-US': 'Error' },
        statusReady:         { 'pt-BR': 'Simulador pronto. Endereço {0} selecionado.', 'en-US': 'Simulator ready. Address {0} selected.' },
        statusAddressSelected:{ 'pt-BR': 'Endereço {0} selecionado.', 'en-US': 'Address {0} selected.' },
        statusWriting:       { 'pt-BR': 'Escrevendo {0} (Bin: {1}) no Endereço {2}...', 'en-US': 'Writing {0} (Bin: {1}) to Address {2}...' },
        statusWriteError:    { 'pt-BR': 'Erro WRITE: Insira 2 dígitos Hex válidos na entrada para escrever no Endereço {0}.', 'en-US': 'WRITE Error: Enter 2 valid Hex digits in input to write to Address {0}.'},
        statusWriteConvError:{ 'pt-BR': 'Erro: Falha na conversão Hex para Binário.', 'en-US': 'Error: Failed to convert Hex to Binary.'},
        statusWriteSuccess:  { 'pt-BR': 'Valor {0} escrito no Endereço {1}. Descarga ativa.', 'en-US': 'Value {0} written to Address {1}. Discharge active.'},
        statusReading:       { 'pt-BR': 'Leitura Endereço {0}: Bin={1}, HEX={2}', 'en-US': 'Read Address {0}: Bin={1}, HEX={2}' },
        statusReadError:     { 'pt-BR': 'Leitura Endereço {0}: Bin={1}, HEX=Erro', 'en-US': 'Read Address {0}: Bin={1}, HEX=Error' },
        statusReadGenericError: { 'pt-BR': 'Ocorreu um erro inesperado durante a leitura.', 'en-US': 'An unexpected error occurred during reading.'},
        statusRefreshing:    { 'pt-BR': 'Executando REFRESH GLOBAL...', 'en-US': 'Executing GLOBAL REFRESH...' },
        statusRefreshDone:   { 'pt-BR': 'REFRESH GLOBAL concluído.', 'en-US': 'GLOBAL REFRESH complete.' },
        statusPowerOff:      { 'pt-BR': 'Energia desligada. Memória volátil zerada. Ligue para continuar.', 'en-US': 'Power OFF. Volatile memory cleared. Switch ON to continue.' }, // NOVO
        statusPowerOn:       { 'pt-BR': 'Energia ligada. Simulador operacional.', 'en-US': 'Power ON. Simulator operational.' }, // NOVO
        statusInitialLoad:   { 'pt-BR': 'Status: Carregando...', 'en-US': 'Status: Loading...' } // NOVO para estado inicial
    };

    // Referências DOM (Atualizadas)
    const mainContentDiv = document.getElementById('main-content'); // NOVO
    const memoryGridDiv = document.getElementById('memory-grid');
    const dataInput = document.getElementById('dataInput');
    const binaryInputDisplay = document.getElementById('binaryInputDisplay');
    const addressSelector = document.getElementById('addressSelector');
    const writeBtn = document.getElementById('writeBtn');
    const readBtn = document.getElementById('readBtn');
    const refreshBtn = document.getElementById('refreshBtn');
    const hexOutput = document.getElementById('hexOutput');
    const lastReadWordIndicator = document.getElementById('lastReadWordIndicator');
    const statusP = document.getElementById('status');
    const dischargeRateSlider = document.getElementById('dischargeRateSlider');
    const dischargeRateValue = document.getElementById('dischargeRateValue');
    const dischargeControlDiv = document.getElementById('discharge-control');
    const toggleDischargeBtn = document.getElementById('toggleDischargeBtn');
    const langSelectorDiv = document.getElementById('language-selector');
    const powerSwitch = document.getElementById('powerSwitch'); // NOVO

    // Estado (Atualizado)
    let capacitorCharge = Array(NUM_WORDS).fill(null).map(() => Array(NUM_BITS).fill(0));
    let dischargeIntervalId = null;
    let selectedWordIndex = 0;
    let dischargeRate = parseFloat(dischargeRateSlider.value);
    let currentLang = document.documentElement.lang || 'pt-BR';
    let isPoweredOn = true; // NOVO - Começa ligado por padrão (corresponde ao 'checked' no HTML)

    // --- Funções Auxiliares (sem mudanças) ---
    function hexToBin(hexString) {
        if (!HEX_REGEX_COMPLETE.test(hexString)) return null;
        const decimalValue = parseInt(hexString, 16);
        return decimalValue.toString(2).padStart(NUM_BITS, '0');
       }
    function binToHex(binString) {
        if (!/^[01]{8}$/.test(binString)) {
             console.error(`Invalid binary string for binToHex: "${binString}"`);
             return null; // Retorna null para indicar erro
        }
        const decimalValue = parseInt(binString, 2);
        // Garante que a conversão para Hex tenha sempre 2 dígitos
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
        // Retorna a chave como fallback, ou uma string de erro mais explícita
        return `[${key}]`;
    }


     // --- Função de Tradução da UI (sem mudanças lógicas internas, mas traduzirá novos elementos) ---
     function setLanguage(lang) {
        if (!['pt-BR', 'en-US'].includes(lang)) return;
        currentLang = lang;
        document.documentElement.lang = lang;

        // Traduz elementos com data-translate
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.dataset.translate;
            const translation = getTranslation(key);

            // Tratamento específico para rótulos complexos (sem alterações)
            if (key === 'lastReadLabel' || key === 'outputValueLabel' || key === 'footerText' || key === 'binaryLabel' || key === 'valueLabel' || key === 'selectedAddressLabel' || key === 'dischargeRateLabel') {
                 // Tenta encontrar o primeiro nó de texto e atualizá-lo
                 let textNodeFound = false;
                 for (let node of element.childNodes) {
                     if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '') {
                         // Adiciona espaço se necessário (exceto para footer)
                         node.nodeValue = translation + (key === 'footerText' ? '' : ' ');
                         textNodeFound = true;
                         break;
                     }
                 }
                 // Fallback se não encontrar nó de texto (menos ideal)
                 if (!textNodeFound && element.firstChild) {
                      console.warn(`Could not find primary text node for key: ${key}. Using textContent.`);
                      // Salva filhos importantes antes de mudar textContent
                       const childrenToKeep = Array.from(element.querySelectorAll('span, strong, code, input, select, a'));
                       element.textContent = translation + (key === 'footerText' ? '' : ' '); // Define texto
                       // Readiciona filhos salvos
                       childrenToKeep.forEach(child => element.appendChild(child));
                 } else if (!textNodeFound) {
                      element.textContent = translation; // Caso simples sem filhos
                 }
            }
            // Trata o link do rodapé
            else if (key === 'footerLinkText' && element.tagName === 'A') {
                 element.textContent = translation;
            }
            // Trata outros elementos (botões, títulos, etc.)
            // Evita atualizar o status diretamente aqui
            else if (element.id !== 'status') {
                 element.textContent = translation;
            }
        });

        // Atualiza atributos title com title-key (incluindo o novo switch)
        document.querySelectorAll('[title-key]').forEach(element => {
             const titleKey = element.getAttribute('title-key'); // Usar getAttribute é mais seguro
             if (titleKey) {
                 element.title = getTranslation(titleKey);
             }
        });

        // Atualiza placeholder do input
        dataInput.placeholder = (lang === 'pt-BR' ? 'A5' : 'A5'); // Placeholder não precisa de chave de tradução complexa

        // Atualiza opções do select
        const addressOptionPrefix = getTranslation('addressOptionPrefix');
        Array.from(addressSelector.options).forEach(option => {
             option.textContent = `${addressOptionPrefix} ${option.value}`;
        });

        // Atualiza título da página
        document.title = getTranslation('pageTitle');

        // Atualiza indicador de leitura (estado inicial/vazio ou lido)
        const hexVal = hexOutput.textContent;
        const errorWordTranslated = getTranslation('errorWord'); // Pega a tradução atual de 'Erro'
        if (hexVal === '--' || hexVal === errorWordTranslated) {
            lastReadWordIndicator.textContent = getTranslation('lastReadIndicatorNone');
        } else {
            // Se já leu algo, apenas atualiza o rótulo mantendo o número do endereço
            // A função getTranslation lida com a formatação '{0}'
            lastReadWordIndicator.textContent = getTranslation('lastReadIndicator', selectedWordIndex);
        }


        // Atualiza status usando a chave e argumentos atuais (importante após outras atualizações)
        // Recupera a chave e os argumentos armazenados no elemento de status
        const currentStatusKey = statusP.dataset.currentStatusKey || (isPoweredOn ? 'statusReady' : 'statusPowerOff');
        let statusArgs = [];
        try {
             // Tenta parsear os argumentos, usa array vazio se falhar ou não existir
             statusArgs = statusP.dataset.statusArgs ? JSON.parse(statusP.dataset.statusArgs) : (isPoweredOn ? [selectedWordIndex] : []);
        } catch (e) {
             console.error("Failed to parse status arguments:", e);
             statusArgs = (isPoweredOn ? [selectedWordIndex] : []); // Fallback seguro
        }
        // Chama updateStatus, que internamente usa getTranslation com o idioma atual
        updateStatus(currentStatusKey, ...statusArgs);


        // Atualiza flags (sem alterações)
        langSelectorDiv.querySelectorAll('.flag').forEach(flag => {
            flag.classList.remove('active');
            if (flag.dataset.lang === lang) {
                flag.classList.add('active');
            }
        });
        // console.log(`Language set to: ${lang}`);
     }


    // --- Função para atualizar o status com tradução (sem mudanças) ---
    function updateStatus(key, ...args) {
        if(statusP){
            // Usa getTranslation para obter o texto no idioma correto
            statusP.textContent = getTranslation(key, ...args);
            // Guarda a chave e argumentos para re-tradução se mudar idioma
            statusP.dataset.currentStatusKey = key;
            statusP.dataset.statusArgs = JSON.stringify(args); // Armazena como JSON string
        } else {
            console.error("Status paragraph element not found!");
        }
    }

    // --- Funções Principais ---

    // Gera a grade de memória (sem mudanças)
    function createMemoryGrid() {
        memoryGridDiv.innerHTML = '';
        addressSelector.innerHTML = ''; // Limpa opções antes de adicionar
        const addressOptionPrefix = getTranslation('addressOptionPrefix'); // Pega no idioma atual

        for (let wordIndex = 0; wordIndex < NUM_WORDS; wordIndex++) {
            // Cria option para o select
            const option = document.createElement('option');
            option.value = wordIndex;
            // Define o texto da opção já traduzido
            option.textContent = `${addressOptionPrefix} ${wordIndex}`;
            addressSelector.appendChild(option);

            // Cria a linha da memória
            const rowDiv = document.createElement('div');
            rowDiv.className = 'memory-row';
            rowDiv.dataset.wordIndex = wordIndex; // Adiciona data attribute para fácil seleção

            // Label do endereço da linha
            const addressLabel = document.createElement('span');
            addressLabel.className = 'row-address-label';
            addressLabel.textContent = `${wordIndex}:`;
            rowDiv.appendChild(addressLabel);

            // Container para os capacitores da palavra
            const capacitorsContainer = document.createElement('div');
            capacitorsContainer.className = 'word-capacitors';

            for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
                const capacitorDiv = document.createElement('div');
                capacitorDiv.className = 'capacitor';
                capacitorDiv.id = `cap-${wordIndex}-${bitIndex}`; // ID único para cada capacitor

                // Label do bit (0-7) dentro do capacitor
                const labelSpan = document.createElement('span');
                labelSpan.className = 'bit-label';
                labelSpan.textContent = `${bitIndex}`;
                capacitorDiv.appendChild(labelSpan);

                // Linha de threshold
                const thresholdLineDiv = document.createElement('div');
                thresholdLineDiv.className = 'threshold-line';
                capacitorDiv.appendChild(thresholdLineDiv);

                // Div que representa a carga
                const chargeDiv = document.createElement('div');
                chargeDiv.className = 'charge';
                chargeDiv.id = `charge-${wordIndex}-${bitIndex}`; // ID único para a carga
                chargeDiv.style.height = '0%'; // Começa descarregado
                capacitorDiv.appendChild(chargeDiv);

                capacitorsContainer.appendChild(capacitorDiv);
            }
            rowDiv.appendChild(capacitorsContainer);
            memoryGridDiv.appendChild(rowDiv);
        }
    }


    // Atualiza display visual (sem mudanças)
    function updateDisplay() {
        if (!memoryGridDiv) {
            console.error("Memory grid element not found for display update.");
            return;
        }
        for (let wordIndex = 0; wordIndex < NUM_WORDS; wordIndex++) {
            for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
                // É mais eficiente buscar o elemento de carga diretamente
                const chargeDiv = document.getElementById(`charge-${wordIndex}-${bitIndex}`);
                if (chargeDiv) {
                    // Verifica se a linha e a coluna existem no array antes de acessar
                    if (capacitorCharge[wordIndex] && typeof capacitorCharge[wordIndex][bitIndex] === 'number') {
                        const charge = capacitorCharge[wordIndex][bitIndex];
                        const chargeHeight = Math.max(0, Math.min(1, charge)) * 100; // Garante entre 0% e 100%
                        chargeDiv.style.height = `${chargeHeight}%`;

                        // Define a cor baseada no nível de carga
                        if (charge === 0) {
                             chargeDiv.style.backgroundColor = 'transparent'; // Sem carga, sem cor
                             // Garante que a transição não cause "flash" ao zerar
                             chargeDiv.style.transition = 'height 0.1s linear';
                        } else if (charge < REFRESH_THRESHOLD) {
                             // Vermelho suave quando abaixo do threshold, mas não zero
                             chargeDiv.style.backgroundColor = 'rgba(255, 100, 100, 0.8)';
                             chargeDiv.style.transition = 'height 0.1s linear, background-color 0.2s ease-in-out';
                        } else if (charge < 0.99) {
                            // Verde mais claro durante a descarga normal (acima do threshold)
                             chargeDiv.style.backgroundColor = 'rgba(76, 175, 80, 0.7)'; // Verde mais suave
                             chargeDiv.style.transition = 'height 0.1s linear, background-color 0.2s ease-in-out';
                         } else {
                             // Verde sólido quando totalmente carregado (ou recarregado)
                             chargeDiv.style.backgroundColor = 'rgba(76, 175, 80, 1)'; // Verde sólido
                             chargeDiv.style.transition = 'height 0.1s linear, background-color 0.2s ease-in-out';
                         }
                    } else {
                         console.warn(`Invalid capacitor state at [${wordIndex}][${bitIndex}]`);
                         chargeDiv.style.height = '0%'; // Estado seguro
                         chargeDiv.style.backgroundColor = 'transparent';
                    }
                }
                 /* else {
                     // Opcional: Log se um elemento de carga não for encontrado (pode ser barulhento durante a criação)
                     // console.warn(`Charge div element not found for cap-${wordIndex}-${bitIndex}`);
                 }*/
            }
        }
       }


    // Simula descarga (sem mudanças)
    function simulateDischarge() {
        // Só executa se a energia estiver ligada
        if (!isPoweredOn) {
            stopDischargeSimulation(); // Garante que pare se a energia for cortada
            return;
        }

        let changed = false;
        let hasChargeRemaining = false; // Flag para verificar se ainda há carga > 0

        for (let wordIndex = 0; wordIndex < NUM_WORDS; wordIndex++) {
            for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
                 // Verifica se o estado é válido antes de operar
                 if (capacitorCharge[wordIndex] && typeof capacitorCharge[wordIndex][bitIndex] === 'number') {
                     if (capacitorCharge[wordIndex][bitIndex] > 0) {
                         capacitorCharge[wordIndex][bitIndex] -= dischargeRate;
                         // Garante que a carga não fique negativa
                         if (capacitorCharge[wordIndex][bitIndex] < 0) {
                              capacitorCharge[wordIndex][bitIndex] = 0;
                         }
                         changed = true; // Houve mudança neste ciclo

                         // Se ainda houver carga > 0 após a descarga, marca a flag
                         if (capacitorCharge[wordIndex][bitIndex] > 0) {
                             hasChargeRemaining = true;
                         }
                     }
                 } else {
                     // Log de aviso se encontrar estado inválido durante a simulação
                     console.warn(`Invalid state encountered during discharge at [${wordIndex}][${bitIndex}]`);
                 }
            }
        }

        // Atualiza o display somente se houve alguma mudança
        if (changed) {
            updateDisplay();
        }

        // Para a simulação se não houver mais nenhuma carga > 0 em toda a memória
        if (!hasChargeRemaining) {
            stopDischargeSimulation();
            // console.log("Discharge simulation stopped: All cells are empty."); // Log opcional
        }
       }


    // Inicia descarga (sem mudanças)
    function startDischargeSimulation() {
        // Só inicia se a energia estiver ligada
        if (!isPoweredOn) return;

        stopDischargeSimulation(); // Limpa qualquer intervalo anterior
        // Verifica se há ALGUMA célula com carga > 0 para iniciar
        const anyCharge = capacitorCharge.flat().some(charge => charge > 0); // flat() simplifica a verificação
        if (anyCharge) {
            dischargeIntervalId = setInterval(simulateDischarge, DISCHARGE_INTERVAL_MS);
            // console.log("Discharge simulation started."); // Log opcional
        } else {
            // console.log("Discharge simulation not started: No charge found."); // Log opcional
        }
       }

    // Para descarga (sem mudanças)
    function stopDischargeSimulation() {
         if (dischargeIntervalId) {
             clearInterval(dischargeIntervalId);
             dischargeIntervalId = null;
             // console.log("Discharge simulation interval cleared."); // Log opcional
         }
       }

    // --- NOVO: Função para Ligar/Desligar ---
    function togglePower(isOn) {
        isPoweredOn = isOn; // Atualiza o estado global

        if (isOn) {
            // Ligando
            mainContentDiv.classList.remove('power-off');
            updateStatus('statusPowerOn');
            // Não reinicia a descarga aqui, pois a memória foi zerada.
            // A descarga só começa após um WRITE.
            // Garante que os elementos interativos estejam habilitados (CSS faz a maior parte)
             dataInput.disabled = false;
             addressSelector.disabled = false;
             writeBtn.disabled = false;
             readBtn.disabled = false;
             refreshBtn.disabled = false;
             dischargeRateSlider.disabled = false;
             toggleDischargeBtn.style.pointerEvents = 'auto'; // Reabilita clique no ícone
        } else {
            // Desligando
            stopDischargeSimulation(); // Para a descarga imediatamente
            // Zera toda a memória (volatilidade)
            capacitorCharge = Array(NUM_WORDS).fill(null).map(() => Array(NUM_BITS).fill(0));
            updateDisplay(); // Mostra a memória zerada
            mainContentDiv.classList.add('power-off'); // Aplica estilo de desligado
            updateStatus('statusPowerOff');
            // Limpa a saída e o indicador de leitura
             hexOutput.textContent = "--";
             lastReadWordIndicator.textContent = getTranslation('lastReadIndicatorNone');
             binaryInputDisplay.textContent = '--------'; // Limpa display binário da entrada
            // Desabilita controles explicitamente (embora o CSS já bloqueie)
             dataInput.disabled = true;
             addressSelector.disabled = true;
             writeBtn.disabled = true;
             readBtn.disabled = true;
             refreshBtn.disabled = true;
             dischargeRateSlider.disabled = true;
             toggleDischargeBtn.style.pointerEvents = 'none'; // Desabilita clique no ícone
             // Fecha o controle de descarga se estiver aberto
             if (dischargeControlDiv.classList.contains('visible')) {
                 toggleDischargeControl(); // Chama a função existente para fechar
             }
        }
        // Garante que o título do switch seja atualizado com o idioma correto
        if (powerSwitch) {
            powerSwitch.title = getTranslation('powerSwitchTitle');
        }
    }


    // --- Handlers (Atualizados com verificação de energia) ---

    // Handler input HEX
    function handleHexInput() {
        // Verifica energia PRIMEIRO
        // if (!isPoweredOn) return; // O CSS pointer-events deve bloquear, mas deixamos por segurança

        const inputElement = dataInput; // Usar referência direta
        let hexValue = inputElement.value.toUpperCase(); // Converte para maiúsculo para consistência

        // 1. Remove caracteres inválidos (qualquer coisa que não seja 0-9, A-F)
        hexValue = hexValue.replace(/[^0-9A-F]/g, '');

        // 2. Limita a 2 caracteres
        if (hexValue.length > 2) {
            hexValue = hexValue.substring(0, 2);
        }

        // 3. Atualiza o valor no input (caso tenha sido corrigido)
        // Evita atualizações desnecessárias se o valor não mudou
        if (inputElement.value.toUpperCase() !== hexValue) {
            // Guarda a posição do cursor antes de mudar o valor
            const start = inputElement.selectionStart;
            const end = inputElement.selectionEnd;
            inputElement.value = hexValue;
            // Restaura a posição do cursor
            inputElement.setSelectionRange(start, end);
        }


        // 4. Atualiza o display binário
        if (hexValue.length === 2) {
            const binaryValue = hexToBin(hexValue); // hexToBin já valida o formato completo
            if (binaryValue) {
                 binaryInputDisplay.textContent = binaryValue;
             } else {
                 // Isso não deveria acontecer se a regex acima funcionar, mas por segurança:
                 binaryInputDisplay.textContent = getTranslation('errorWord');
             }
        } else {
            // Se não tem 2 dígitos, mostra placeholders
            binaryInputDisplay.textContent = '--------';
        }
    }


    // Handler mudança de endereço
    function handleAddressChange() {
        if (!isPoweredOn) return; // Segurança extra

        const newIndex = parseInt(addressSelector.value, 10);

        // Remove a classe da linha anteriormente selecionada (se houver)
        const previousSelectedRow = memoryGridDiv.querySelector('.memory-row.selected-word');
        if (previousSelectedRow) {
            previousSelectedRow.classList.remove('selected-word');
        }

        // Adiciona a classe à nova linha selecionada
        const newSelectedRow = memoryGridDiv.querySelector(`.memory-row[data-word-index="${newIndex}"]`);
        if (newSelectedRow) {
            newSelectedRow.classList.add('selected-word');
        } else {
            // Log de erro se a linha correspondente não for encontrada
             console.error(`Memory row with index ${newIndex} not found.`);
        }


        selectedWordIndex = newIndex;
        updateStatus('statusAddressSelected', selectedWordIndex);

        // Limpa a área de saída ao mudar de endereço, como antes
        hexOutput.textContent = "--";
        // Atualiza o indicador de leitura para o novo endereço selecionado
        lastReadWordIndicator.textContent = getTranslation('lastReadIndicator', selectedWordIndex);
    }

    // Handler WRITE
    function handleWrite() {
        if (!isPoweredOn) return; // Segurança extra

        const currentHexValue = dataInput.value.toUpperCase(); // Garante caixa alta

        // Validação: Verifica se tem exatamente 2 dígitos hexadecimais
        if (!HEX_REGEX_COMPLETE.test(currentHexValue)) {
            updateStatus('statusWriteError', selectedWordIndex);
            dataInput.focus(); // Coloca o foco no input para correção
            return;
        }

        // Conversão Hex para Binário
        const binaryData = hexToBin(currentHexValue);
        if (!binaryData) {
             // Esta verificação é redundante devido ao HEX_REGEX_COMPLETE, mas segura
             updateStatus('statusWriteConvError');
             console.error(`Hex to Binary conversion failed unexpectedly for: ${currentHexValue}`);
             return;
        }

        // Atualiza status para indicar escrita
        updateStatus('statusWriting', currentHexValue, binaryData, selectedWordIndex);

        // Atualiza o estado interno (capacitorCharge)
        // Verifica se a palavra selecionada existe no array
         if(capacitorCharge[selectedWordIndex]) {
             for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
                 // Converte o caractere binário ('0' ou '1') para número (0 ou 1)
                 capacitorCharge[selectedWordIndex][bitIndex] = parseInt(binaryData[bitIndex], 10);
             }
         } else {
              console.error(`Invalid selectedWordIndex ${selectedWordIndex} during WRITE.`);
              updateStatus('statusWriteError', selectedWordIndex); // Informa erro genérico
              return;
         }


        // Atualiza a interface visual e inicia a simulação de descarga
        updateDisplay();
        startDischargeSimulation(); // A descarga começa após a escrita

        // Atualiza o status para sucesso após um pequeno delay (para feedback visual)
        // Usar setTimeout 0 ou um valor pequeno como 10ms pode melhorar a percepção
        setTimeout(() => {
            // Verifica se ainda está ligado (caso o usuário desligue muito rápido)
             if(isPoweredOn) {
                 updateStatus('statusWriteSuccess', currentHexValue, selectedWordIndex);
             }
        }, 50); // Delay de 50ms
    }

    // Handler READ
    function handleRead() {
        if (!isPoweredOn) return; // Segurança extra

        try {
            // Validação do índice selecionado
            if (selectedWordIndex < 0 || selectedWordIndex >= NUM_WORDS || !capacitorCharge[selectedWordIndex]) {
                console.error(`Invalid selectedWordIndex for READ: ${selectedWordIndex}`);
                updateStatus('statusReadGenericError');
                hexOutput.textContent = getTranslation('errorWord'); // Mostra Erro na saída
                lastReadWordIndicator.textContent = getTranslation('lastReadIndicatorNone'); // Reseta indicador
                return;
            }

            let binaryReadValue = '';
            const wordData = capacitorCharge[selectedWordIndex];

            // Lê cada bit da palavra selecionada
            for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
                // Verifica se o bit específico existe e é um número
                if (typeof wordData[bitIndex] === 'number') {
                    // Compara a carga com o threshold para determinar o bit (1 ou 0)
                    binaryReadValue += (wordData[bitIndex] >= REFRESH_THRESHOLD) ? '1' : '0';
                } else {
                    // Se encontrar um estado inválido, assume 0 e loga erro
                    console.error(`Error reading capacitorCharge[${selectedWordIndex}][${bitIndex}] during READ.`);
                    binaryReadValue += '0'; // Assume 0 como fallback seguro
                }
            }

            // Converte o valor binário lido para hexadecimal
            const hexReadValue = binToHex(binaryReadValue);

            // Atualiza a área de saída
            if (hexOutput) {
                // Mostra o valor HEX ou a palavra de erro traduzida se a conversão falhar
                hexOutput.textContent = hexReadValue !== null ? hexReadValue : getTranslation('errorWord');
            } else {
                console.error("Output element 'hexOutput' not found!");
            }

            // Atualiza o indicador de qual endereço foi lido
            if (lastReadWordIndicator) {
                lastReadWordIndicator.textContent = getTranslation('lastReadIndicator', selectedWordIndex);
            } else {
                console.error("Output element 'lastReadWordIndicator' not found!");
            }

            // Atualiza o status com o resultado da leitura
            if (hexReadValue !== null) {
                updateStatus('statusReading', selectedWordIndex, binaryReadValue, hexReadValue);
            } else {
                // Se binToHex falhou (não deveria com a lógica atual, mas por segurança)
                updateStatus('statusReadError', selectedWordIndex, binaryReadValue);
            }
            // console.log(`Read attempt: Word ${selectedWordIndex}, Binary ${binaryReadValue}, Hex ${hexReadValue}`); // Log para debug

        } catch (error) {
            console.error("Error during handleRead:", error);
            updateStatus('statusReadGenericError');
            if (hexOutput) hexOutput.textContent = getTranslation('errorWord');
             if (lastReadWordIndicator) lastReadWordIndicator.textContent = getTranslation('lastReadIndicatorNone');
        }
    }

    // Handler REFRESH
    function handleRefresh() {
        if (!isPoweredOn) return; // Segurança extra

        updateStatus('statusRefreshing');
        // Limpa a saída, pois o refresh não é uma leitura direcionada
        hexOutput.textContent = "--";
        // Mantém o indicador no endereço selecionado, mas sem valor lido
         lastReadWordIndicator.textContent = getTranslation('lastReadIndicator', selectedWordIndex);


        let refreshed = false; // Flag para verificar se alguma célula foi realmente alterada

        for (let wordIndex = 0; wordIndex < NUM_WORDS; wordIndex++) {
            // Pula se a linha não existir no array (segurança)
            if (!capacitorCharge[wordIndex]) continue;

            for (let bitIndex = 0; bitIndex < NUM_BITS; bitIndex++) {
                // Pula se o bit não for um número válido (segurança)
                 if (typeof capacitorCharge[wordIndex][bitIndex] !== 'number') continue;

                const currentCharge = capacitorCharge[wordIndex][bitIndex];

                // Aplica a lógica de refresh apenas se houver alguma carga
                if (currentCharge > 0) {
                    if (currentCharge >= REFRESH_THRESHOLD) {
                        // Se a carga está acima ou igual ao threshold e não está já em 1.0, recarrega para 1.0
                        if (currentCharge < 1.0) {
                            capacitorCharge[wordIndex][bitIndex] = 1.0;
                            refreshed = true;
                        }
                    } else {
                        // Se a carga está abaixo do threshold (mas > 0), descarrega para 0.0
                        capacitorCharge[wordIndex][bitIndex] = 0.0;
                        refreshed = true;
                    }
                }
                // Se a carga já é 0, não faz nada.
            }
        }

        // Atualiza o display e reinicia a descarga APENAS se alguma célula foi alterada
        if (refreshed) {
            updateDisplay();
            startDischargeSimulation(); // Reinicia (ou inicia) a descarga se necessário
        }

        // Atualiza o status para concluído
        // Usar setTimeout para permitir que o status "Refreshing..." seja visível
        setTimeout(() => {
            // Verifica se ainda está ligado
             if (isPoweredOn) {
                 updateStatus('statusRefreshDone');
             }
        }, 50); // Delay curto
    }

    // Handler mudança no slider
    function handleDischargeRateChange() {
        if (!isPoweredOn) return; // Segurança extra
        dischargeRate = parseFloat(dischargeRateSlider.value);
        // Atualiza o valor exibido ao lado do slider, formatado com 4 casas decimais
        dischargeRateValue.textContent = dischargeRate.toFixed(4);
        // Não precisa reiniciar a simulação aqui, o próximo ciclo de `simulateDischarge` usará a nova taxa.
    }

    // Handler para o Toggle do Slider de Descarga
    function toggleDischargeControl() {
        if (!isPoweredOn) return; // Segurança extra

        // Alterna a classe 'visible' na div de controle
        dischargeControlDiv.classList.toggle('visible');

        // Opcional: Atualizar tooltip do botão do relógio para indicar estado (aberto/fechado)
        // Se precisar disso, adicione novas chaves de tradução
        // Ex: toggleDischargeBtn.title = dischargeControlDiv.classList.contains('visible') ? getTranslation('...') : getTranslation('...');
    }


    // --- Inicialização ---
    function initializeSimulator() {
        console.log("Initializing Simulator..."); // Log de início

        // 1. Define o idioma inicial (antes de criar a grade para ter os textos corretos)
        // Tenta detectar o idioma do navegador, fallback para pt-BR
        const browserLang = navigator.language || navigator.userLanguage;
        currentLang = browserLang.startsWith('en') ? 'en-US' : 'pt-BR';
        // Aplica o idioma detectado ou o padrão
        setLanguage(currentLang);

        // 2. Cria a grade de memória visual (agora com textos no idioma correto)
        createMemoryGrid();

        // 3. Define estado inicial
        selectedWordIndex = 0; // Começa no endereço 0
        addressSelector.value = selectedWordIndex; // Define o valor do dropdown
        dischargeRate = parseFloat(dischargeRateSlider.value); // Pega valor inicial do slider
        dischargeRateValue.textContent = dischargeRate.toFixed(4); // Mostra valor inicial formatado
        isPoweredOn = powerSwitch.checked; // Sincroniza estado JS com o HTML inicial

        // 4. Aplica estado inicial do interruptor (liga/desliga visualmente e funcionalmente)
        // togglePower(isPoweredOn); // Chama a função para aplicar classes e status corretos

        // 5. Aplica seleção visual inicial da linha e status inicial
        handleAddressChange(); // Marca a linha 0 e define status inicial (considerando se está ligado)

        // 6. Atualiza o display visual inicial (mostra memória zerada)
        updateDisplay();

         // 7. Aplica estado de energia inicial (DEPOIS de tudo criado)
         // Isso garante que a classe power-off/on seja aplicada corretamente
         // e o status inicial seja definido (Power ON ou Power OFF)
         togglePower(isPoweredOn); // Chama DE NOVO para garantir status e classes corretas

        console.log("Simulator Initialized."); // Log de fim
    }


    // --- Event Listeners (Atualizados) ---
    addressSelector.addEventListener('change', handleAddressChange);
    dataInput.addEventListener('input', handleHexInput); // 'input' é melhor que 'keyup' para detectar colagens, etc.
    writeBtn.addEventListener('click', handleWrite);
    readBtn.addEventListener('click', handleRead);
    refreshBtn.addEventListener('click', handleRefresh);
    dischargeRateSlider.addEventListener('input', handleDischargeRateChange); // 'input' é melhor para sliders
    toggleDischargeBtn.addEventListener('click', toggleDischargeControl);
    powerSwitch.addEventListener('change', (event) => { // Listener para o interruptor
        togglePower(event.target.checked);
    });

    // Listeners para as bandeiras de idioma (sem mudanças)
    langSelectorDiv.querySelectorAll('.flag').forEach(flag => {
        flag.addEventListener('click', (event) => {
            const newLang = event.target.dataset.lang;
            if (newLang !== currentLang) {
                setLanguage(newLang);
            }
        });
    });

    // --- Inicia o Simulador ---
    initializeSimulator(); // Chama a função de inicialização encapsulada

}); // Fim do DOMContentLoaded