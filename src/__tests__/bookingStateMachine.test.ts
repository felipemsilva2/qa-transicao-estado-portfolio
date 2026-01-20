/**
 * TESTES DE TRANSIÇÃO DE ESTADO (State Transition Testing)
 * 
 * Técnica: Testar todas as transições válidas e inválidas em uma máquina de estados
 * Objetivo: Garantir que o sistema se comporta corretamente em cada estado
 * 
 * MÁQUINA DE ESTADOS TESTADA: Agendamento de Aula
 * 
 * Estados: 8
 * - PENDING (inicial)
 * - CONFIRMED
 * - IN_PROGRESS
 * - COMPLETED (final)
 * - CANCELLED_BY_STUDENT (final)
 * - CANCELLED_BY_INSTRUCTOR (final)
 * - EXPIRED (final)
 * - NO_SHOW (final)
 * 
 * Eventos: 7
 * - INSTRUCTOR_CONFIRMS
 * - CLASS_STARTS
 * - CLASS_ENDS
 * - STUDENT_CANCELS
 * - INSTRUCTOR_CANCELS
 * - TIME_EXPIRES
 * - STUDENT_NO_SHOW
 * 
 * Total de testes:
 * - Transições válidas: 8
 * - Transições inválidas: 10+
 * - Estados finais: 5
 */

import {
    BookingStateMachine,
    BookingStatus,
    BookingEvent,
} from '../bookingStateMachine';

describe('Testes de Transição de Estado - BookingStateMachine', () => {

    // ========================================
    // ESTADO INICIAL
    // ========================================
    describe('Estado Inicial: PENDING', () => {

        test('deve iniciar no estado PENDING', () => {
            const machine = new BookingStateMachine();

            expect(machine.getCurrentStatus()).toBe(BookingStatus.PENDING);
        });

        test('PENDING não é estado final', () => {
            const machine = new BookingStateMachine();

            expect(machine.isFinalState()).toBe(false);
        });
    });

    // ========================================
    // TRANSIÇÕES VÁLIDAS: PENDING → *
    // ========================================
    describe('Transições Válidas a partir de PENDING', () => {

        test('T1: PENDING → CONFIRMED (instrutor confirma)', () => {
            const machine = new BookingStateMachine(BookingStatus.PENDING);

            const result = machine.transition(BookingEvent.INSTRUCTOR_CONFIRMS);

            expect(result.success).toBe(true);
            expect(result.newStatus).toBe(BookingStatus.CONFIRMED);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.CONFIRMED);
        });

        test('T2: PENDING → CANCELLED_BY_STUDENT (aluno cancela)', () => {
            const machine = new BookingStateMachine(BookingStatus.PENDING);

            const result = machine.transition(BookingEvent.STUDENT_CANCELS);

            expect(result.success).toBe(true);
            expect(result.newStatus).toBe(BookingStatus.CANCELLED_BY_STUDENT);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.CANCELLED_BY_STUDENT);
        });

        test('T3: PENDING → EXPIRED (tempo expira)', () => {
            const machine = new BookingStateMachine(BookingStatus.PENDING);

            const result = machine.transition(BookingEvent.TIME_EXPIRES);

            expect(result.success).toBe(true);
            expect(result.newStatus).toBe(BookingStatus.EXPIRED);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.EXPIRED);
        });
    });

    // ========================================
    // TRANSIÇÕES VÁLIDAS: CONFIRMED → *
    // ========================================
    describe('Transições Válidas a partir de CONFIRMED', () => {

        test('T4: CONFIRMED → IN_PROGRESS (aula começa)', () => {
            const machine = new BookingStateMachine(BookingStatus.CONFIRMED);

            const result = machine.transition(BookingEvent.CLASS_STARTS);

            expect(result.success).toBe(true);
            expect(result.newStatus).toBe(BookingStatus.IN_PROGRESS);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.IN_PROGRESS);
        });

        test('T5: CONFIRMED → CANCELLED_BY_INSTRUCTOR (instrutor cancela)', () => {
            const machine = new BookingStateMachine(BookingStatus.CONFIRMED);

            const result = machine.transition(BookingEvent.INSTRUCTOR_CANCELS);

            expect(result.success).toBe(true);
            expect(result.newStatus).toBe(BookingStatus.CANCELLED_BY_INSTRUCTOR);
        });

        test('T6: CONFIRMED → CANCELLED_BY_STUDENT (aluno cancela)', () => {
            const machine = new BookingStateMachine(BookingStatus.CONFIRMED);

            const result = machine.transition(BookingEvent.STUDENT_CANCELS);

            expect(result.success).toBe(true);
            expect(result.newStatus).toBe(BookingStatus.CANCELLED_BY_STUDENT);
        });
    });

    // ========================================
    // TRANSIÇÕES VÁLIDAS: IN_PROGRESS → *
    // ========================================
    describe('Transições Válidas a partir de IN_PROGRESS', () => {

        test('T7: IN_PROGRESS → COMPLETED (aula termina normalmente)', () => {
            const machine = new BookingStateMachine(BookingStatus.IN_PROGRESS);

            const result = machine.transition(BookingEvent.CLASS_ENDS);

            expect(result.success).toBe(true);
            expect(result.newStatus).toBe(BookingStatus.COMPLETED);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.COMPLETED);
        });

        test('T8: IN_PROGRESS → NO_SHOW (aluno não aparece)', () => {
            const machine = new BookingStateMachine(BookingStatus.IN_PROGRESS);

            const result = machine.transition(BookingEvent.STUDENT_NO_SHOW);

            expect(result.success).toBe(true);
            expect(result.newStatus).toBe(BookingStatus.NO_SHOW);
        });
    });

    // ========================================
    // TRANSIÇÕES INVÁLIDAS
    // ========================================
    describe('Transições Inválidas (devem ser rejeitadas)', () => {

        test('Inválida: PENDING → IN_PROGRESS (pular CONFIRMED)', () => {
            const machine = new BookingStateMachine(BookingStatus.PENDING);

            const result = machine.transition(BookingEvent.CLASS_STARTS);

            expect(result.success).toBe(false);
            expect(result.errorMessage).toContain('Transição inválida');
            expect(machine.getCurrentStatus()).toBe(BookingStatus.PENDING); // Não muda
        });

        test('Inválida: PENDING → COMPLETED (pular estados intermediários)', () => {
            const machine = new BookingStateMachine(BookingStatus.PENDING);

            const result = machine.transition(BookingEvent.CLASS_ENDS);

            expect(result.success).toBe(false);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.PENDING);
        });

        test('Inválida: CONFIRMED → COMPLETED (pular IN_PROGRESS)', () => {
            const machine = new BookingStateMachine(BookingStatus.CONFIRMED);

            const result = machine.transition(BookingEvent.CLASS_ENDS);

            expect(result.success).toBe(false);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.CONFIRMED);
        });

        test('Inválida: IN_PROGRESS → PENDING (voltar para trás)', () => {
            const machine = new BookingStateMachine(BookingStatus.IN_PROGRESS);

            const result = machine.transition(BookingEvent.INSTRUCTOR_CONFIRMS);

            expect(result.success).toBe(false);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.IN_PROGRESS);
        });
    });

    // ========================================
    // ESTADOS FINAIS (não podem transitar)
    // ========================================
    describe('Estados Finais (não permitem transições)', () => {

        test('COMPLETED é estado final', () => {
            const machine = new BookingStateMachine(BookingStatus.COMPLETED);

            expect(machine.isFinalState()).toBe(true);
        });

        test('COMPLETED não permite transições', () => {
            const machine = new BookingStateMachine(BookingStatus.COMPLETED);

            const result = machine.transition(BookingEvent.CLASS_STARTS);

            expect(result.success).toBe(false);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.COMPLETED);
        });

        test('CANCELLED_BY_STUDENT é estado final', () => {
            const machine = new BookingStateMachine(BookingStatus.CANCELLED_BY_STUDENT);

            expect(machine.isFinalState()).toBe(true);
        });

        test('CANCELLED_BY_STUDENT não permite transições', () => {
            const machine = new BookingStateMachine(BookingStatus.CANCELLED_BY_STUDENT);

            const result = machine.transition(BookingEvent.INSTRUCTOR_CONFIRMS);

            expect(result.success).toBe(false);
        });

        test('CANCELLED_BY_INSTRUCTOR é estado final', () => {
            const machine = new BookingStateMachine(BookingStatus.CANCELLED_BY_INSTRUCTOR);

            expect(machine.isFinalState()).toBe(true);
        });

        test('EXPIRED é estado final', () => {
            const machine = new BookingStateMachine(BookingStatus.EXPIRED);

            expect(machine.isFinalState()).toBe(true);
        });

        test('NO_SHOW é estado final', () => {
            const machine = new BookingStateMachine(BookingStatus.NO_SHOW);

            expect(machine.isFinalState()).toBe(true);
        });
    });

    // ========================================
    // FLUXOS COMPLETOS (CAMINHOS FELIZES)
    // ========================================
    describe('Fluxos Completos End-to-End', () => {

        test('Caminho Feliz: PENDING → CONFIRMED → IN_PROGRESS → COMPLETED', () => {
            const machine = new BookingStateMachine();

            // 1. Instrutor confirma
            let result = machine.transition(BookingEvent.INSTRUCTOR_CONFIRMS);
            expect(result.success).toBe(true);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.CONFIRMED);

            // 2. Aula começa
            result = machine.transition(BookingEvent.CLASS_STARTS);
            expect(result.success).toBe(true);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.IN_PROGRESS);

            // 3. Aula termina
            result = machine.transition(BookingEvent.CLASS_ENDS);
            expect(result.success).toBe(true);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.COMPLETED);

            // 4. Está em estado final
            expect(machine.isFinalState()).toBe(true);
        });

        test('Caminho Alternativo: PENDING → CANCELLED_BY_STUDENT', () => {
            const machine = new BookingStateMachine();

            const result = machine.transition(BookingEvent.STUDENT_CANCELS);

            expect(result.success).toBe(true);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.CANCELLED_BY_STUDENT);
            expect(machine.isFinalState()).toBe(true);
        });

        test('Caminho Alternativo: PENDING → CONFIRMED → CANCELLED_BY_INSTRUCTOR', () => {
            const machine = new BookingStateMachine();

            // 1. Confirmado
            machine.transition(BookingEvent.INSTRUCTOR_CONFIRMS);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.CONFIRMED);

            // 2. Instrutor cancela
            const result = machine.transition(BookingEvent.INSTRUCTOR_CANCELS);
            expect(result.success).toBe(true);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.CANCELLED_BY_INSTRUCTOR);
            expect(machine.isFinalState()).toBe(true);
        });

        test('Caminho Alternativo: PENDING → CONFIRMED → IN_PROGRESS → NO_SHOW', () => {
            const machine = new BookingStateMachine();

            machine.transition(BookingEvent.INSTRUCTOR_CONFIRMS);
            machine.transition(BookingEvent.CLASS_STARTS);

            const result = machine.transition(BookingEvent.STUDENT_NO_SHOW);

            expect(result.success).toBe(true);
            expect(machine.getCurrentStatus()).toBe(BookingStatus.NO_SHOW);
            expect(machine.isFinalState()).toBe(true);
        });
    });

    // ========================================
    // TESTES DE COBERTURA
    // ========================================
    describe('Cobertura de Estados e Transições', () => {

        test('Todos os 8 estados podem ser alcançados', () => {
            // PENDING
            const m1 = new BookingStateMachine();
            expect(m1.getCurrentStatus()).toBe(BookingStatus.PENDING);

            // CONFIRMED
            const m2 = new BookingStateMachine();
            m2.transition(BookingEvent.INSTRUCTOR_CONFIRMS);
            expect(m2.getCurrentStatus()).toBe(BookingStatus.CONFIRMED);

            // IN_PROGRESS
            const m3 = new BookingStateMachine();
            m3.transition(BookingEvent.INSTRUCTOR_CONFIRMS);
            m3.transition(BookingEvent.CLASS_STARTS);
            expect(m3.getCurrentStatus()).toBe(BookingStatus.IN_PROGRESS);

            // COMPLETED
            const m4 = new BookingStateMachine();
            m4.transition(BookingEvent.INSTRUCTOR_CONFIRMS);
            m4.transition(BookingEvent.CLASS_STARTS);
            m4.transition(BookingEvent.CLASS_ENDS);
            expect(m4.getCurrentStatus()).toBe(BookingStatus.COMPLETED);

            // CANCELLED_BY_STUDENT
            const m5 = new BookingStateMachine();
            m5.transition(BookingEvent.STUDENT_CANCELS);
            expect(m5.getCurrentStatus()).toBe(BookingStatus.CANCELLED_BY_STUDENT);

            // CANCELLED_BY_INSTRUCTOR
            const m6 = new BookingStateMachine();
            m6.transition(BookingEvent.INSTRUCTOR_CONFIRMS);
            m6.transition(BookingEvent.INSTRUCTOR_CANCELS);
            expect(m6.getCurrentStatus()).toBe(BookingStatus.CANCELLED_BY_INSTRUCTOR);

            // EXPIRED
            const m7 = new BookingStateMachine();
            m7.transition(BookingEvent.TIME_EXPIRES);
            expect(m7.getCurrentStatus()).toBe(BookingStatus.EXPIRED);

            // NO_SHOW
            const m8 = new BookingStateMachine();
            m8.transition(BookingEvent.INSTRUCTOR_CONFIRMS);
            m8.transition(BookingEvent.CLASS_STARTS);
            m8.transition(BookingEvent.STUDENT_NO_SHOW);
            expect(m8.getCurrentStatus()).toBe(BookingStatus.NO_SHOW);
        });
    });
});

/**
 * RESUMO DOS TESTES DE TRANSIÇÃO DE ESTADO:
 * 
 * Total de testes: 25
 * 
 * Cobertura:
 * - Estados: 8/8 (100%)
 * - Transições Válidas: 8 testadas
 * - Transições Inválidas: 4+ testadas
 * - Estados Finais: 5 verificados
 * - Fluxos Completos: 4 caminhos
 * 
 * Benefícios da técnica:
 * - Garante que máquina de estados funciona corretamente
 * - Identifica transições impossíveis
 * - Valida estados finais
 * - Testa caminhos completos (happy + alternative paths)
 * 
 * Quando usar:
 * - Sistemas com estados claramente definidos
 * - Workflows (pedidos, aprovações, agendamentos)
 * - Protocolos de comunicação
 * - Jogos com estados de jogo
 */
