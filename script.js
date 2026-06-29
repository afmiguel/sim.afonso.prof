// Espera o conteúdo da página ser totalmente carregado antes de executar o script
document.addEventListener('DOMContentLoaded', () => {

    // 1. Objeto com todas as traduções
    const translations = {
        'pt-BR': {
            pageTitle: "Simuladores Educacionais",
            mainHeading: "Simuladores Educacionais de Hardware",
            subHeading: "Explore visualmente conceitos de computação e eletrônica.",
            accessBtn: "Acessar Simulador",
            footerText: "Desenvolvido por prof. Afonso Miguel - ",
            footerLinkText: "Canal YouTube",

            counterTitle: "Contador Mecânico",
            counterDesc: "Visualize o funcionamento de um contador mecânico, como os encontrados em odômetros antigos, e entenda a propagação do 'vai-um'.",

            sramTitle: "Simulador de Memória SRAM",
            sramDesc: "Explore a estrutura e operação da Memória de Acesso Aleatório Estática (SRAM), conhecida por sua velocidade e armazenamento baseado em flip-flops.",

            dramTitle: "Simulador de Memória DRAM",
            dramDesc: "Entenda os conceitos de carga, descarga de capacitores e a necessidade de refresh na Memória de Acesso Aleatório Dinâmica (DRAM).",

            romTitle: "Simulador de Memória ROM / PROM",
            romDesc: "Simule a programação (gravação única ou 'queima') e a leitura de Memórias Somente de Leitura Programáveis.",

            uartTitle: "Simulador de Comunicação UART",
            uartDesc: "Simule a transmissão e recepção de dados bit a bit usando o protocolo de comunicação serial assíncrona UART, incluindo start/stop bits e paridade.",

            threadsTitle: "Simulador de Threads",
            threadsDesc: "Demonstra a diferença de execução sequencial, concorrente e paralela, e o impacto na responsividade.",

            processorTitle: "Simulador de Processador",
            processorDesc: "Simule um processador, código assembly, código de máquina e o funcionamento integrado destes componentes.",

            interruptTitle: "Simulador de Interrupção de Hardware",
            interruptDesc: "Demonstra como um programa principal pode ser pausado por um pedido de interrupção (IRQ), desviar para uma rotina de serviço (ISR) e retornar ao ponto exato onde parou.",

            adcTitle: "Simulador de ADC — Quantização e Codificação",
            adcDesc: "Visualize o processo de quantização e codificação de um conversor analógico-digital (ADC), com fundo de escala ajustável, seleção de bits e ajuste de zero (offset de ½ LSB).",

            sarAdcTitle: "Simulador de ADC SAR — Aproximações Sucessivas",
            sarAdcDesc: "Visualize passo a passo o funcionamento de um conversor ADC por Registro de Aproximação Sucessiva (SAR), com diagrama de blocos animado, gráfico de convergência e log detalhado de cada ciclo."
        },
        'en-US': {
            pageTitle: "Educational Simulators",
            mainHeading: "Educational Hardware Simulators",
            subHeading: "Visually explore computing and electronics concepts.",
            accessBtn: "Access Simulator",
            footerText: "Developed by prof. Afonso Miguel - ",
            footerLinkText: "YouTube Channel",

            counterTitle: "Mechanical Counter",
            counterDesc: "Visualize the operation of a mechanical counter, like those in old odometers, and understand carry propagation.",

            sramTitle: "SRAM Memory Simulator",
            sramDesc: "Explore the structure and operation of Static Random-Access Memory (SRAM), known for its speed and flip-flop-based storage.",

            dramTitle: "DRAM Memory Simulator",
            dramDesc: "Understand the concepts of capacitor charging, discharging, and the need for refresh in Dynamic Random-Access Memory (DRAM).",

            romTitle: "ROM / PROM Memory Simulator",
            romDesc: "Simulate the programming (single write or 'burning') and reading of Programmable Read-Only Memories.",

            uartTitle: "UART Communication Simulator",
            uartDesc: "Simulate bit-by-bit data transmission and reception using the UART asynchronous serial protocol, including start/stop bits and parity.",

            threadsTitle: "Threads Simulator",
            threadsDesc: "Demonstrates the difference between sequential, concurrent, and parallel execution, and its impact on responsiveness.",

            processorTitle: "Processor Simulator",
            processorDesc: "Simulate a processor, assembly code, machine code, and the integrated operation of these components.",

            interruptTitle: "Hardware Interrupt Simulator",
            interruptDesc: "Demonstrates how a main program can be paused by an interrupt request (IRQ), divert to a service routine (ISR), and then return to the exact point where it left off.",

            adcTitle: "ADC Simulator — Quantization and Coding",
            adcDesc: "Visualize the quantization and coding process of an analog-to-digital converter (ADC), with adjustable full scale, bit selection, and zero adjustment (½ LSB offset).",

            sarAdcTitle: "SAR ADC Simulator — Successive Approximations",
            sarAdcDesc: "Visualize step by step the operation of a Successive Approximation Register (SAR) ADC, with an animated block diagram, convergence chart, and detailed log for each cycle."
        }
    };

    // 2. Elementos do seletor de idioma
    const langSelector = document.getElementById('language-selector');
    const flags = langSelector.querySelectorAll('.flag');

    // 3. Função para definir o idioma
    const setLanguage = (lang) => {
        // Verifica se o idioma solicitado existe nas traduções
        if (!translations[lang]) {
            console.error(`Language "${lang}" not found.`);
            return;
        }

        // Atualiza a classe 'active' nas bandeiras
        flags.forEach(flag => {
            if (flag.getAttribute('data-lang') === lang) {
                flag.classList.add('active');
            } else {
                flag.classList.remove('active');
            }
        });

        // Itera sobre todos os elementos que precisam de tradução
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            if (translations[lang][key]) {
                element.textContent = translations[lang][key];
            }
        });

        // Atualiza o atributo lang da tag <html>
        document.documentElement.lang = lang;
    };

    // 4. Adiciona os eventos de clique nas bandeiras
    flags.forEach(flag => {
        flag.addEventListener('click', (event) => {
            const selectedLang = event.currentTarget.getAttribute('data-lang');
            setLanguage(selectedLang);
        });
    });

    // 5. Define o idioma inicial com base no navegador ou usa 'pt-BR' como padrão
    const userLang = navigator.language || navigator.userLanguage;
    const defaultLang = userLang.startsWith('en') ? 'en-US' : 'pt-BR';
    setLanguage(defaultLang);
});