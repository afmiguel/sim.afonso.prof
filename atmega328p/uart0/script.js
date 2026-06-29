document.getElementById('calculateBtn').addEventListener('click', function() {
    // --- Obter valores dos inputs ---
    const f_cpu = parseInt(document.getElementById('f_cpu').value);
    const baud = parseInt(document.getElementById('baud').value);
    const dataBits = parseInt(document.getElementById('databits').value);
    const parity = document.getElementById('parity').value;
    const stopBits = parseInt(document.getElementById('stopbits').value);
    const use_u2x = document.getElementById('use_u2x').checked;
    const enable_rx = document.getElementById('enable_rx').checked;
    const enable_tx = document.getElementById('enable_tx').checked;
    // Novas flags de interrupção
    const enable_rxcie = document.getElementById('enable_rxcie').checked;
    const enable_txcie = document.getElementById('enable_txcie').checked;
    const enable_udrie = document.getElementById('enable_udrie').checked;

    const outputEl = document.getElementById('output');

    // --- Validação básica ---
    if (isNaN(f_cpu) || f_cpu <= 0 || isNaN(baud) || baud <= 0) {
        outputEl.textContent = "Erro: F_CPU e Baud Rate devem ser números positivos.";
        outputEl.style.color = 'red';
        return;
    }
     outputEl.style.color = ''; // Resetar cor

    // --- Cálculo do UBRR ---
    let ubrr;
    let actualBaud;
    let error;
    const divisor = use_u2x ? 8 : 16;
    ubrr = Math.round((f_cpu / (divisor * baud)) - 1);

    // --- Verificação de limites do UBRR ---
    if (ubrr < 0 || ubrr > 4095) {
         outputEl.textContent = `Erro: Impossível alcançar o Baud Rate ${baud} bps com F_CPU=${f_cpu} Hz ${use_u2x ? ' (U2X=1)' : ' (U2X=0)'}.\nValor UBRR calculado (${ubrr}) fora da faixa (0-4095).`;
         outputEl.style.color = 'red';
         return;
    }

    // --- Calcular Baud Rate Real e Erro ---
    actualBaud = f_cpu / (divisor * (ubrr + 1));
    error = ((actualBaud - baud) / baud) * 100;

    // --- Calcular valores dos registradores UCSR ---
    let ucsr0a = 0;
    let ucsr0b = 0;
    let ucsr0c = 0;

    // UCSR0A - Bit U2X0
    if (use_u2x) ucsr0a |= (1 << 1); // U2X0 = 1

    // UCSR0B - Bits RXEN0, TXEN0, UCSZ02 E INTERRUPÇÕES
    if (enable_rxcie) ucsr0b |= (1 << 7); // RXCIE0 = 1
    if (enable_txcie) ucsr0b |= (1 << 6); // TXCIE0 = 1
    if (enable_udrie) ucsr0b |= (1 << 5); // UDRIE0 = 1
    if (enable_rx)    ucsr0b |= (1 << 4); // RXEN0 = 1
    if (enable_tx)    ucsr0b |= (1 << 3); // TXEN0 = 1
    if (dataBits === 9) ucsr0b |= (1 << 2); // UCSZ02 = 1

    // UCSR0C - Bits UMSEL0, UPM0, USBS0, UCSZ01:0
    if (parity === 'E') ucsr0c |= (1 << 5); // UPM01=1, UPM00=0
    else if (parity === 'O') ucsr0c |= (1 << 5) | (1 << 4); // UPM01=1, UPM00=1
    if (stopBits === 2) ucsr0c |= (1 << 3); // USBS0 = 1
    switch (dataBits) {
        case 6: ucsr0c |= (1 << 1); break; // UCSZ01=0, UCSZ00=1
        case 7: ucsr0c |= (1 << 2); break; // UCSZ01=1, UCSZ00=0
        case 8: case 9: ucsr0c |= (1 << 2) | (1 << 1); break; // UCSZ01=1, UCSZ00=1
    }

    // --- Formatar a saída ---
    let outputText = `--- Configuração Base ---\n`;
    outputText += `F_CPU:        ${f_cpu.toLocaleString('pt-BR')} Hz\n`;
    outputText += `Baud Desejado: ${baud.toLocaleString('pt-BR')} bps\n`;
    outputText += `Modo U2X0:    ${use_u2x ? 'Ativado (1)' : 'Desativado (0)'}\n`;
    outputText += `Frame:        ${dataBits} data bits, ${parity === 'N' ? 'Sem Paridade' : (parity === 'E' ? 'Paridade Par' : 'Paridade Ímpar')}, ${stopBits} stop bit(s)\n`;
    outputText += `Habilitados:  RX=${enable_rx}, TX=${enable_tx}\n`;
    outputText += `Interrupções: RXCIE=${enable_rxcie}, TXCIE=${enable_txcie}, UDRIE=${enable_udrie}\n\n`; // Mostrar status das interrupções

    outputText += `--- Cálculos Baud Rate ---\n`;
    outputText += `UBRR0 Calculado: ${ubrr} (0x${ubrr.toString(16).toUpperCase().padStart(4, '0')})\n`;
    outputText += `Baud Rate Real: ${actualBaud.toFixed(2)} bps\n`;
    outputText += `Erro Percentual: ${error.toFixed(2)} % ${Math.abs(error) > 3 ? '<-- ATENÇÃO: Erro alto!' : ''}\n\n`;

    outputText += `--- Valores dos Registradores ---\n`;
    const ubrr0h_val = (ubrr >> 8);
    const ubrr0l_val = (ubrr & 0xFF);
    outputText += `UBRR0H = 0x${ubrr0h_val.toString(16).toUpperCase().padStart(2, '0')}   (Bin: 0b${ubrr0h_val.toString(2).padStart(8, '0')})\n`;
    outputText += `UBRR0L = 0x${ubrr0l_val.toString(16).toUpperCase().padStart(2, '0')}   (Bin: 0b${ubrr0l_val.toString(2).padStart(8, '0')})\n\n`;

    outputText += `UCSR0A = 0x${ucsr0a.toString(16).toUpperCase().padStart(2, '0')}   (Bin: 0b${ucsr0a.toString(2).padStart(8, '0')})\n`;
    outputText += `   // Bits significativos: U2X0=${use_u2x ? 1 : 0} (Outros são flags de status)\n\n`;

    // Descrição mais detalhada para UCSR0B incluindo interrupções
    outputText += `UCSR0B = 0x${ucsr0b.toString(16).toUpperCase().padStart(2, '0')}   (Bin: 0b${ucsr0b.toString(2).padStart(8, '0')})\n`;
    outputText += `   // Bits: RXCIE0=${enable_rxcie?1:0}, TXCIE0=${enable_txcie?1:0}, UDRIE0=${enable_udrie?1:0}, RXEN0=${enable_rx?1:0}, TXEN0=${enable_tx?1:0}, UCSZ02=${(dataBits === 9) ? 1 : 0}\n\n`;

    outputText += `UCSR0C = 0x${ucsr0c.toString(16).toUpperCase().padStart(2, '0')}   (Bin: 0b${ucsr0c.toString(2).padStart(8, '0')})\n`;
    const parityDesc = (parity === 'E') ? '10(Par)' : (parity === 'O' ? '11(Ímpar)' : '00(Nenhum)');
    const dataDesc = (dataBits === 5) ? '00(5b)' : (dataBits === 6 ? '01(6b)' : (dataBits === 7 ? '10(7b)' : '11(8/9b)'));
    outputText += `   // Bits: UMSEL=00(Async), UPM=${parityDesc}, USBS=${stopBits === 2 ? '1(2sb)' : '0(1sb)'}, UCSZ1:0=${dataDesc}\n`;

    // --- Seção de Instruções para Interrupções (Condicional) ---
    if (enable_rxcie || enable_txcie || enable_udrie) {
        outputText += `\n--- Instruções Adicionais para Interrupções Habilitadas ---\n`;
        outputText += `Lembre-se de:\n`;
        outputText += `1. Habilitar as interrupções globais no seu código:\n`;
        outputText += `   - Em C: sei(); (requer #include <avr/interrupt.h>)\n`;
        outputText += `   - Em Assembly: sei\n`;
        outputText += `2. Definir as Rotinas de Serviço de Interrupção (ISR / Interrupt Handler) para os vetores correspondentes.\n\n`;

        outputText += `Exemplo Conceitual (Verifique nomes exatos no datasheet/compilador):\n\n`;

        outputText += `Em C (avr-gcc):\n`;
        outputText += `   #include <avr/interrupt.h>\n\n`;
        if (enable_rxcie) {
            outputText += `   ISR(USART_RX_vect) {         // Vetor para RX Complete\n`;
            outputText += `       unsigned char data = UDR0; // Ler o dado recebido (limpa a flag RXC0)\n`;
            outputText += `       // ... processar o 'data' ...\n`;
            outputText += `   }\n\n`;
        }
        if (enable_txcie) {
             outputText += `   ISR(USART_TX_vect) {         // Vetor para TX Complete\n`;
             outputText += `       // Transmissão completa (Shift register vazio). \n`;
             outputText += `       // Usado com menos frequência que UDRE.\n`;
             outputText += `   }\n\n`;
        }
        if (enable_udrie) {
             outputText += `   ISR(USART_UDRE_vect) {        // Vetor para Data Register Empty\n`;
             outputText += `       // Registrador UDR0 está pronto para receber o *próximo* byte.\n`;
             outputText += `       if (/* ainda há dados para enviar */) {\n`;
             outputText += `           UDR0 = /* próximo byte */; // Envia próximo byte (limpa a flag UDRE0 temporariamente)\n`;
             outputText += `       } else {\n`;
             outputText += `           UCSR0B &= ~(1 << UDRIE0); // Desabilita esta interrupção (UDRIE0=0)\n`;
             outputText += `       }\n`;
             outputText += `   }\n\n`;
        }

        outputText += `Em Assembly (AVRASM / similar):\n`;
        outputText += `   ; --- Na tabela de vetores (geralmente no início) ---\n`;
        if (enable_rxcie) outputText += `   .org USART_RX_vect\n   rjmp USART_RX_ISR\n`;
        if (enable_txcie) outputText += `   .org USART_TX_vect\n   rjmp USART_TX_ISR\n`;
        if (enable_udrie) outputText += `   .org USART_UDRE_vect\n   rjmp USART_UDRE_ISR\n`;
        outputText += `   ; ... outros vetores ...\n\n`;

        outputText += `   ; --- Rotinas de tratamento (em qualquer lugar no código) ---\n`;
         if (enable_rxcie) {
            outputText += `   USART_RX_ISR:\n`;
            outputText += `      in r16, UDR0    ; Lê o dado recebido (limpa flag RXC0)\n`;
            outputText += `      ; ... processa r16 ...\n`;
            outputText += `      reti\n\n`;
        }
        if (enable_txcie) {
            outputText += `   USART_TX_ISR:\n`;
            outputText += `      ; Código para tratar TX Complete\n`;
            outputText += `      reti\n\n`;
        }
        if (enable_udrie) {
            outputText += `   USART_UDRE_ISR:\n`;
            outputText += `      ; Verifica se há mais dados\n`;
            outputText += `      ; Se sim: lds r16, ponteiro_dado\n`;
            outputText += `      ;         out UDR0, r16 ; Envia (limpa flag UDRE0 temp.)\n`;
            outputText += `      ;         ; atualiza ponteiro_dado\n`;
            outputText += `      ; Se não: ldi r16, (1<<RXEN0)|(1<<TXEN0) ; Exemplo: mantém RX/TX, desliga UDRIE0\n`;
            outputText += `      ;         ; (Carregar o valor de UCSR0B SEM o bit UDRIE0)\n`;
            outputText += `      ;         out UCSR0B, r16\n`;
            outputText += `      reti\n\n`;
        }
        outputText += `Nota: Os nomes dos vetores (USART_RX_vect, etc.) e registradores (UDR0, UCSR0B) devem corresponder aos usados pelo seu compilador/assembler específico (consulte os arquivos '.inc' ou headers).\n`;
    }

    outputEl.textContent = outputText;
});