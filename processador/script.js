document.addEventListener('DOMContentLoaded', () => {
    // Referências aos elementos da UI
    const assemblyCodeTextarea = document.getElementById('assemblyCode');
    const assembleButton = document.getElementById('assembleButton');
    const clockButton = document.getElementById('clockButton');
    const memoryViewDiv = document.getElementById('memoryView');
    const generalRegistersViewDiv = document.getElementById('generalRegistersView');
    const regPCElem = document.getElementById('regPC');
    const regIRElem = document.getElementById('regIR');
    const regZFlagElem = document.getElementById('regZFlag'); 
    const ioPINInput = document.getElementById('ioPIN'); 
    const ioPOUTElem = document.getElementById('ioPOUT'); 
    const errorMessageDiv = document.getElementById('errorMessage');
    const simulationMessageDiv = document.getElementById('simulationMessage');

    const stageIndicatorFetch = document.getElementById('stageIndicatorFetch');
    const stageIndicatorDecode = document.getElementById('stageIndicatorDecode');
    const stageIndicatorExecute = document.getElementById('stageIndicatorExecute');
    const stageIndicators = [stageIndicatorFetch, stageIndicatorDecode, stageIndicatorExecute];

    const loadExample1Button = document.getElementById('loadExample1');
    const loadExample2Button = document.getElementById('loadExample2');
    const loadExample3Button = document.getElementById('loadExample3');
    const loadExample4Button = document.getElementById('loadExample4'); 

    // Constantes do processador
    const MEMORY_SIZE = 32;
    const NUM_REGISTERS = 4; // Alterado para 4 registradores (R0, R1, R2, R3)

    // Estado do processador
    let memory = new Array(MEMORY_SIZE).fill(0);
    let registers = {
        GP: new Array(NUM_REGISTERS).fill(0), // Array para R0-R3
        PC: 0,
        IR: 0,
        Z_FLAG: 0 
    };
    let io = { PIN: 0, POUT: 0 };
    let labels = {};
    let haltExecution = false;

    const CYCLE_STAGES = { FETCH: 'FETCH', DECODE: 'DECODE', EXECUTE: 'EXECUTE' };
    let currentCycleStage = CYCLE_STAGES.FETCH;
    let fetchedPC = -1; 

    const OPCODES = {
        'movi': 0b0001, 'mov':  0b0010, 'in':   0b0011, 'out':  0b0100,
        'add':  0b0101, 'sub':  0b0110, 'inc':  0b0111, 'jmp':  0b1000,
        'jz':   0b1001  
    };
    const MNEMONICS = {};
    for (const key in OPCODES) { MNEMONICS[OPCODES[key]] = key.toUpperCase(); }

    const exampleCodes = {
        1: `; Exemplo 1: Movimentação e Soma
; R0 = 25, R1 = 10, R2 = R0, R0 = R0+R1, out R0
inicio:
  movi R0, 25   ; R0 = 25
  movi R1, 10   ; R1 = 10
  mov R2, R0    ; R2 = R0 (R2 = 25)
  add R0, R1    ; R0 = R0 + R1 (25+10=35)
  out R0        ; Mostra R0 (35) em POUT
fim_ex1:
  jmp fim_ex1   ; Loop infinito`,
        2: `; Exemplo 2: Contagem regressiva simples
; R0 de 3 a 0. Z_FLAG será setada no final.
  movi R0, 3     ; Contador R0 = 3
  movi R1, 1     ; Decremento R1 = 1
loop_ex2:
  out R0         ; Mostra R0
  sub R0, R1     ; R0 = R0 - 1 (Z_FLAG será 1 quando R0 for 0)
  jz fim_ex2     ; Se R0 for zero, pula para o fim
  jmp loop_ex2   ; Continua o loop
fim_ex2:
  movi R0, 255   ; Sinaliza fim
  out R0
  jmp fim_ex2`,
        3: `; Exemplo 3: Entrada, Processamento, Saída
; Lê PIN para R0, R0 = R0 + 10 (em R1), out R0
inicio_ex3:
  in R0          ; Lê valor de PIN para R0
  movi R1, 10    ; Carrega 10 em R1
  add R0, R1     ; Soma R0 + R1, resultado em R0
  out R0         ; Mostra resultado em POUT
fim_ex3:
  jmp fim_ex3    ; Loop infinito`,
        4: `; Exemplo 4: Uso do JZ (Jump if Zero)
; Decrementa R0 de 2 até 0. Quando R0 for 0, salta para 'final'.
; Teste de Z_FLAG com MOV: R3 = R2 (onde R2 é 0)
  movi R2, 0    ; R2 = 0 (para teste de Z_FLAG com MOV)
  mov R3, R2    ; R3 = R2 (R3 = 0). Z_FLAG deve ser 1.
  jz executar_loop_principal ; Se Z_FLAG é 1 (R3 foi 0), salta.
  
  ; Código de falha (não deveria ser alcançado se mov R3,R2 e JZ funcionam)
  movi R0, 111  ; Sinaliza erro no teste JZ inicial
  out R0
  jmp parada_erro

executar_loop_principal:
  movi R0, 2    ; Contador R0 = 2
  movi R1, 1    ; Decremento R1 = 1
loop_principal:
  out R0        ; Mostra R0
  sub R0, R1    ; R0 = R0 - 1. Z_FLAG é atualizada.
  jz final      ; Se R0 é zero (Z_FLAG=1), salta para 'final'
  jmp loop_principal ; Senão, continua loop

final:
  movi R0, 255  ; Indica fim do programa principal
  out R0
parada_erro:  ; Usado por ambos os JMPs de finalização/erro
  jmp parada_erro     ; Loop de parada`
    };

    function toHex(value, length = 2) {
        return value.toString(16).toUpperCase().padStart(length, '0');
    }

    function showMessage(element, message, isError = true) {
        element.textContent = message;
        element.style.display = 'block';
        element.className = isError ? 'error-message' : 'info-message';
    }

    function clearMessages() {
        errorMessageDiv.style.display = 'none';
        simulationMessageDiv.style.display = 'none';
    }

    function blinkElements(elementIds, duration = 400, highlightClass = 'blink-highlight') {
        const elementsToBlink = [];
        elementIds.forEach(id => {
            if (id === 'ioPIN') { 
                elementsToBlink.push(document.getElementById('pinOuterContainer'));
            } else if (id === 'ioPOUTElem') { 
                 elementsToBlink.push(document.getElementById('poutOuterContainer'));
            } else {
                const el = document.getElementById(id);
                if (el) elementsToBlink.push(el);
            }
        });
        
        elementsToBlink.forEach(el => el.classList.add(highlightClass));
        setTimeout(() => {
            elementsToBlink.forEach(el => el.classList.remove(highlightClass));
        }, duration);
    }

    function updateStageIndicatorsUI() {
        stageIndicators.forEach(indicator => indicator.classList.remove('active'));
        switch (currentCycleStage) {
            case CYCLE_STAGES.FETCH: stageIndicatorFetch.classList.add('active'); break;
            case CYCLE_STAGES.DECODE: stageIndicatorDecode.classList.add('active'); break;
            case CYCLE_STAGES.EXECUTE: stageIndicatorExecute.classList.add('active'); break;
        }
    }

    function initializeUI() {
        memoryViewDiv.innerHTML = '';
        for (let i = 0; i < MEMORY_SIZE; i++) {
            const cell = document.createElement('div');
            cell.classList.add('memory-cell');
            cell.id = `memcell${i}`;
            cell.innerHTML = `<span class="mem-address">${toHex(i)}:</span><span class="mem-value" id="memval${i}">${toHex(memory[i])}</span>`;
            memoryViewDiv.appendChild(cell);
        }

        generalRegistersViewDiv.innerHTML = ''; // Limpa antes de popular
        for (let i = 0; i < NUM_REGISTERS; i++) { // Agora NUM_REGISTERS é 4
            const regItem = document.createElement('div');
            regItem.classList.add('register-item');
            regItem.innerHTML = `<span class="reg-name">R${i}:</span><span id="regR${i}" class="reg-value">${toHex(registers.GP[i])}</span>`;
            generalRegistersViewDiv.appendChild(regItem);
        }
        updateProcessorStateView();
        updateStageIndicatorsUI(); 
    }

    function updateMemoryView() {
        for (let i = 0; i < MEMORY_SIZE; i++) {
            const memVal = document.getElementById(`memval${i}`);
            if (memVal) memVal.textContent = toHex(memory[i]);
        }
        updateMemoryHighlighting();
    }

    function updateProcessorStateView() {
        for (let i = 0; i < NUM_REGISTERS; i++) { // Agora NUM_REGISTERS é 4
            const regR = document.getElementById(`regR${i}`);
            if (regR) regR.textContent = toHex(registers.GP[i]);
        }
        regPCElem.textContent = toHex(registers.PC);
        regIRElem.textContent = toHex(registers.IR, 4);
        regZFlagElem.textContent = registers.Z_FLAG.toString(); 
        ioPINInput.value = toHex(io.PIN); 
        ioPOUTElem.textContent = toHex(io.POUT); 
        updateMemoryHighlighting();
        updateStageIndicatorsUI(); 
    }

    function updateMemoryHighlighting() {
        document.querySelectorAll('.memory-cell.pc-highlight').forEach(cell => {
            cell.classList.remove('pc-highlight');
        });

        if (!haltExecution && registers.PC < MEMORY_SIZE - 1 && currentCycleStage === CYCLE_STAGES.FETCH) {
            const cell1 = document.getElementById(`memcell${registers.PC}`);
            const cell2 = document.getElementById(`memcell${registers.PC + 1}`);
            if (cell1) cell1.classList.add('pc-highlight');
            if (cell2) cell2.classList.add('pc-highlight');
        } else if (fetchedPC !== -1 && (currentCycleStage === CYCLE_STAGES.DECODE || currentCycleStage === CYCLE_STAGES.EXECUTE)) {
            const cell1 = document.getElementById(`memcell${fetchedPC}`);
            const cell2 = document.getElementById(`memcell${fetchedPC + 1}`);
            if (cell1) cell1.classList.add('pc-highlight');
            if (cell2) cell2.classList.add('pc-highlight');
        }
    }

    function getRegisterCode(regStr) {
        if (regStr && regStr.toUpperCase().startsWith('R')) {
            const regNum = parseInt(regStr.substring(1));
            // Validação para R0-R3
            if (regNum >= 0 && regNum < NUM_REGISTERS) return regNum; 
        }
        throw new Error(`Registrador inválido: ${regStr}. Use R0-R3.`);
    }

    function assemble() {
        clearMessages();
        haltExecution = false;
        currentCycleStage = CYCLE_STAGES.FETCH; 
        fetchedPC = -1;

        const code = assemblyCodeTextarea.value;
        const lines = code.split('\n');

        labels = {};
        memory.fill(0);
        registers.GP.fill(0); // Array GP agora tem tamanho 4
        registers.PC = 0;
        registers.IR = 0;
        registers.Z_FLAG = 0; 
        io.POUT = 0;
        const pinVal = parseInt(ioPINInput.value, 16);
        io.PIN = isNaN(pinVal) || pinVal < 0 || pinVal > 255 ? 0 : pinVal;
        ioPINInput.value = toHex(io.PIN);

        let currentAddress = 0;
        const instructions = [];

        try {
            for (let i = 0; i < lines.length; i++) {
                let line = lines[i].trim();
                if (line.includes(';')) line = line.substring(0, line.indexOf(';')).trim();
                if (line === '') continue;

                if (line.endsWith(':')) {
                    const labelName = line.slice(0, -1).trim().toLowerCase();
                    if (!/^[a-z_][a-z0-9_]*$/.test(labelName)) throw new Error(`Nome de label inválido "${labelName}" na linha ${i + 1}.`);
                    if (labels[labelName] !== undefined) throw new Error(`Label "${labelName}" redefinido na linha ${i + 1}.`);
                    labels[labelName] = currentAddress;
                } else {
                    if (currentAddress + 1 >= MEMORY_SIZE) throw new Error(`Memória insuficiente (linha ${i + 1}).`);
                    instructions.push({ lineContent: line, address: currentAddress, lineNumber: i + 1 });
                    currentAddress += 2;
                }
            }

            for (const instr of instructions) {
                const parts = instr.lineContent.toLowerCase().split(/[ ,]+/);
                const mnemonic = parts[0];
                if (!OPCODES.hasOwnProperty(mnemonic)) throw new Error(`Mnemônico desconhecido "${mnemonic}" na linha ${instr.lineNumber}.`);
                
                const opcode = OPCODES[mnemonic];
                let byte1 = 0, byte2 = 0;

                switch (mnemonic) {
                    case 'movi':
                        if (parts.length !== 3) throw new Error(`MOVI inválido (linha ${instr.lineNumber}).`);
                        byte1 = (opcode << 4) | getRegisterCode(parts[1]);
                        const imm = parseInt(parts[2]);
                        if (isNaN(imm) || imm < 0 || imm > 255) throw new Error(`Imediato inválido MOVI (linha ${instr.lineNumber}).`);
                        byte2 = imm;
                        break;
                    case 'mov': case 'add': case 'sub':
                        if (parts.length !== 3) throw new Error(`${mnemonic.toUpperCase()} inválido (linha ${instr.lineNumber}).`);
                        byte1 = (opcode << 4) | getRegisterCode(parts[1]);
                        byte2 = (getRegisterCode(parts[2]) << 4);
                        break;
                    case 'in': case 'inc':
                        if (parts.length !== 2) throw new Error(`${mnemonic.toUpperCase()} inválido (linha ${instr.lineNumber}).`);
                        byte1 = (opcode << 4) | getRegisterCode(parts[1]);
                        byte2 = 0x00;
                        break;
                    case 'out':
                        if (parts.length !== 2) throw new Error(`OUT inválido (linha ${instr.lineNumber}).`);
                        byte1 = (opcode << 4) | getRegisterCode(parts[1]);
                        byte2 = 0x00;
                        break;
                    case 'jmp': 
                    case 'jz':  
                        if (parts.length !== 2) throw new Error(`${mnemonic.toUpperCase()} inválido (linha ${instr.lineNumber}).`);
                        const labelName = parts[1].toLowerCase();
                        if (labels[labelName] === undefined) throw new Error(`Label "${labelName}" não definido (${mnemonic.toUpperCase()} linha ${instr.lineNumber}).`);
                        const targetAddress = labels[labelName];
                        if (targetAddress % 2 !== 0) throw new Error(`Endereço de ${mnemonic.toUpperCase()} para "${labelName}" deve ser par.`);
                        byte1 = (opcode << 4); 
                        byte2 = targetAddress;
                        break;
                    default: throw new Error(`Instrução "${mnemonic}" não implementada (linha ${instr.lineNumber}).`);
                }
                memory[instr.address] = byte1;
                memory[instr.address + 1] = byte2;
            }
            showMessage(simulationMessageDiv, "Código montado!", false);
        } catch (error) {
            showMessage(errorMessageDiv, `Erro de Montagem: ${error.message}`);
            memory.fill(0);
        } finally {
            updateMemoryView();
            updateProcessorStateView(); 
        }
    }

    function executeClockCycle() {
        clearMessages();
        if (haltExecution) {
            showMessage(simulationMessageDiv, "Execução parada. Monte o código para reiniciar.", false);
            updateProcessorStateView();
            return;
        }

        const pinVal = parseInt(ioPINInput.value, 16);
        io.PIN = isNaN(pinVal) || pinVal < 0 || pinVal > 255 ? io.PIN : pinVal;
        ioPINInput.value = toHex(io.PIN);

        let message = "";
        let tempResult; 

        if (currentCycleStage === CYCLE_STAGES.FETCH) {
            const pc = registers.PC;
            if (pc < 0 || pc + 1 >= MEMORY_SIZE) {
                message = `Fim do programa ou PC inválido (${toHex(pc)}).`;
                haltExecution = true;
            } else {
                fetchedPC = pc;
                const byte1 = memory[pc];
                const byte2 = memory[pc + 1];
                registers.IR = (byte1 << 8) | byte2;
                registers.PC = pc + 2; 
                blinkElements([`memcell${fetchedPC}`, `memcell${fetchedPC + 1}`, 'regIR']);
                message = `Busca: IR = ${toHex(registers.IR, 4)}, PC = ${toHex(registers.PC)}.`;
                currentCycleStage = CYCLE_STAGES.DECODE;
            }
        } else if (currentCycleStage === CYCLE_STAGES.DECODE) {
            blinkElements(['regIR']); 
            const opcodeVal = (registers.IR >> 12) & 0x0F;
            const mnemonic = MNEMONICS[opcodeVal] || "DESCONHECIDO";
            message = `Decodificação: Instrução em IR é ${mnemonic}.`;
            currentCycleStage = CYCLE_STAGES.EXECUTE;
        } else if (currentCycleStage === CYCLE_STAGES.EXECUTE) {
            const ir = registers.IR;
            const opcodeVal = (ir >> 12) & 0x0F; 
            const rxCode = (ir >> 8) & 0x0F;    
            const operand2Byte = ir & 0x00FF;   

            message = `Execução: ${MNEMONICS[opcodeVal] || 'N/A'}. `;
            
            try {
                switch (opcodeVal) {
                    case OPCODES.movi:
                        tempResult = operand2Byte;
                        registers.GP[rxCode] = tempResult;
                        registers.Z_FLAG = (tempResult === 0) ? 1 : 0;
                        message += `R${rxCode} = ${toHex(tempResult)}. Z=${registers.Z_FLAG}.`;
                        blinkElements([`regR${rxCode}`, 'regZFlag']);
                        break;
                    case OPCODES.mov:
                        const ryCodeMov = operand2Byte >> 4;
                        if (ryCodeMov >= NUM_REGISTERS) throw new Error(`Registrador Ry (R${ryCodeMov}) inválido.`);
                        tempResult = registers.GP[ryCodeMov];
                        registers.GP[rxCode] = tempResult;
                        registers.Z_FLAG = (tempResult === 0) ? 1 : 0;
                        message += `R${rxCode} = R${ryCodeMov} (${toHex(tempResult)}). Z=${registers.Z_FLAG}.`;
                        blinkElements([`regR${rxCode}`, `regR${ryCodeMov}`, 'regZFlag']);
                        break;
                    case OPCODES.in:
                        tempResult = io.PIN & 0xFF;
                        registers.GP[rxCode] = tempResult;
                        registers.Z_FLAG = (tempResult === 0) ? 1 : 0;
                        message += `R${rxCode} = PIN (${toHex(tempResult)}). Z=${registers.Z_FLAG}.`;
                        blinkElements([`regR${rxCode}`, 'ioPIN', 'regZFlag']);
                        break;
                    case OPCODES.out: 
                        io.POUT = registers.GP[rxCode]; 
                        message += `POUT = R${rxCode} (${toHex(io.POUT)}).`;
                        blinkElements([`regR${rxCode}`, 'ioPOUTElem']);
                        break;
                    case OPCODES.add:
                        const ryCodeAdd = operand2Byte >> 4;
                        if (ryCodeAdd >= NUM_REGISTERS) throw new Error(`Registrador Ry (R${ryCodeAdd}) inválido.`);
                        tempResult = (registers.GP[rxCode] + registers.GP[ryCodeAdd]) & 0xFF;
                        registers.GP[rxCode] = tempResult;
                        registers.Z_FLAG = (tempResult === 0) ? 1 : 0;
                        message += `R${rxCode} += R${ryCodeAdd} (${toHex(tempResult)}). Z=${registers.Z_FLAG}.`;
                        blinkElements([`regR${rxCode}`, `regR${ryCodeAdd}`, 'regZFlag']);
                        break;
                    case OPCODES.sub:
                        const ryCodeSub = operand2Byte >> 4;
                        if (ryCodeSub >= NUM_REGISTERS) throw new Error(`Registrador Ry (R${ryCodeSub}) inválido.`);
                        tempResult = (registers.GP[rxCode] - registers.GP[ryCodeSub]) & 0xFF;
                        registers.GP[rxCode] = tempResult;
                        registers.Z_FLAG = (tempResult === 0) ? 1 : 0;
                        message += `R${rxCode} -= R${ryCodeSub} (${toHex(tempResult)}). Z=${registers.Z_FLAG}.`;
                        blinkElements([`regR${rxCode}`, `regR${ryCodeSub}`, 'regZFlag']);
                        break;
                    case OPCODES.inc:
                        tempResult = (registers.GP[rxCode] + 1) & 0xFF;
                        registers.GP[rxCode] = tempResult;
                        registers.Z_FLAG = (tempResult === 0) ? 1 : 0;
                        message += `R${rxCode}++ (${toHex(tempResult)}). Z=${registers.Z_FLAG}.`;
                        blinkElements([`regR${rxCode}`, 'regZFlag']);
                        break;
                    case OPCODES.jmp: 
                        registers.PC = operand2Byte; 
                        if (registers.PC < 0 || registers.PC >= MEMORY_SIZE || registers.PC % 2 !== 0) {
                            throw new Error(`Endereço JMP inválido: ${toHex(registers.PC)}.`);
                        }
                        message += `PC = ${toHex(registers.PC)}.`;
                        blinkElements(['regPC']);
                        break;
                    case OPCODES.jz: 
                        if (registers.Z_FLAG === 1) {
                            registers.PC = operand2Byte;
                            if (registers.PC < 0 || registers.PC >= MEMORY_SIZE || registers.PC % 2 !== 0) {
                                throw new Error(`Endereço JZ inválido: ${toHex(registers.PC)}.`);
                            }
                            message += `Z=1, Salto para ${toHex(registers.PC)}.`;
                            blinkElements(['regPC', 'regZFlag']);
                        } else {
                            message += `Z=0, Salto não realizado.`;
                            blinkElements(['regZFlag']); 
                        }
                        break;
                    default:
                        throw new Error(`Opcode não implementado: ${toHex(opcodeVal)}`);
                }
                
                if (registers.PC >= MEMORY_SIZE && opcodeVal !== OPCODES.jmp && opcodeVal !== OPCODES.jz) { 
                     message += ` Fim do programa (PC=${toHex(registers.PC)}).`;
                     haltExecution = true;
                } else if (registers.PC >= MEMORY_SIZE && (opcodeVal === OPCODES.jmp || (opcodeVal === OPCODES.jz && registers.Z_FLAG === 1)) && operand2Byte >= MEMORY_SIZE){
                    message += ` Salto para fora da memória (PC=${toHex(registers.PC)}).`;
                    haltExecution = true;
                }

            } catch (error) {
                message = `Erro de Execução: ${error.message} (IR=${toHex(ir,4)})`;
                haltExecution = true;
            } finally {
                currentCycleStage = CYCLE_STAGES.FETCH;
                fetchedPC = -1; 
            }
        }
        
        if (haltExecution && !message.toLowerCase().includes("parada")) {
            showMessage(simulationMessageDiv, `${message} Execução parada.`, !message.toLowerCase().includes("erro"));
        } else if (haltExecution) {
             showMessage(simulationMessageDiv, message, !message.toLowerCase().includes("fim do programa"));
        }
        else {
            showMessage(simulationMessageDiv, message, false);
        }
        updateProcessorStateView(); 
    }

    function loadExampleCode(exampleNumber) {
        const currentCode = assemblyCodeTextarea.value.trim();
        const exampleText = exampleCodes[exampleNumber];

        if (currentCode !== "" && currentCode !== exampleText) {
            if (!confirm("O código assembly atual será sobrescrito. Deseja continuar?")) {
                return; 
            }
        }
        assemblyCodeTextarea.value = exampleText;
        showMessage(simulationMessageDiv, `Exemplo ${exampleNumber} carregado.`, false);
        assemble(); 
    }

    assembleButton.addEventListener('click', assemble);
    clockButton.addEventListener('click', executeClockCycle);
    
    loadExample1Button.addEventListener('click', () => loadExampleCode(1));
    loadExample2Button.addEventListener('click', () => loadExampleCode(2));
    loadExample3Button.addEventListener('click', () => loadExampleCode(3));
    if(loadExample4Button) loadExample4Button.addEventListener('click', () => loadExampleCode(4));


    ioPINInput.addEventListener('change', () => {
        const pinVal = parseInt(ioPINInput.value, 16);
        if (!isNaN(pinVal) && pinVal >= 0 && pinVal <= 255) {
            io.PIN = pinVal;
            ioPINInput.value = toHex(io.PIN);
        } else {
            ioPINInput.value = toHex(io.PIN);
            showMessage(simulationMessageDiv, "Valor de PIN inválido. Use hexadecimal 00-FF.", false);
        }
    });

    initializeUI();
    showMessage(simulationMessageDiv, "Pronto para montar o código. Estágio inicial: Busca.", false);
    updateStageIndicatorsUI(); 
});
