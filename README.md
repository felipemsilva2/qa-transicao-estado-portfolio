# 🧪 Testes de Transição de Estado - QA Portfolio

[![Tests](https://img.shields.io/badge/tests-25-success)](.)
[![Technique](https://img.shields.io/badge/t%C3%A9cnica-State%20Transition%20Testing-blue)](.)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](.)
[![Jest](https://img.shields.io/badge/Jest-29+-green)](.)

> Demonstração profissional de **State Transition Testing** aplicado em máquina de estados real

**Autor**: Felipe Silva - QA Júnior  
**Projeto Base**: Vrumi Connect (Fluxo de Agendamento)

---

## 🎯 O que é State Transition Testing?

**Definição**: Técnica de teste que valida o comportamento de um sistema que pode estar em diferentes estados e transita entre eles baseado em eventos.

**Objetivo**: Garantir que todas as transições válidas funcionam e que transições inválidas são rejeitadas.

**Quando usar**: Sistemas com workflows, estados de pedido, protocolos, jogos, aprovações.

---

## 💡 O Sistema Testado

### Máquina de Estados: Agendamento de Aula

**Contexto Real**: No app Vrumi, um agendamento passa por vários estados desde a criação até a conclusão.

**8 Estados**:
1. `PENDING` - Aguardando confirmação
2. `CONFIRMED` - Confirmado pelo instrutor
3. `IN_PROGRESS` - Aula em andamento
4. `COMPLETED` - Concluído ✓
5. `CANCELLED_BY_STUDENT` - Cancelado pelo aluno ✓
6. `CANCELLED_BY_INSTRUCTOR` - Cancelado pelo instrutor ✓
7. `EXPIRED` - Tempo expirou ✓
8. `NO_SHOW` - Aluno não compareceu ✓

(✓ = Estado final)

**7 Eventos**:
- `INSTRUCTOR_CONFIRMS`
- `CLASS_STARTS`
- `CLASS_ENDS`
- `STUDENT_CANCELS`
- `INSTRUCTOR_CANCELS`
- `TIME_EXPIRES`
- `STUDENT_NO_SHOW`

---

## 📊 Diagrama de Estados

```
                 ┌─────────────┐
                 │   PENDING   │ (inicial)
                 └──────┬──────┘
                        │
     ┌──────────────────┼──────────────────┐
     │                  │                  │
instructor_confirms student_cancels  time_expires
     │                  │                  │
     ▼                  ▼                  ▼
┌──────────┐   ┌─────────────────┐  ┌──────────┐
│CONFIRMED │   │CANCELLED_STUDENT│  │ EXPIRED  │ (final)
└────┬─────┘   └─────────────────┘  └──────────┘
     │                (final)
  ┌──┴──┐
  │     │
class  instructor
starts cancels
  │     │
  ▼     ▼
┌───────────┐  ┌──────────────────┐
│IN_PROGRESS│  │CANCELLED_INSTRUC.│ (final)
└─────┬─────┘  └──────────────────┘
      │
   ┌──┴───┐
   │      │
class   student
ends    no_show
   │      │
   ▼      ▼
┌────────┐ ┌─────────┐
│COMPLET.│ │ NO_SHOW │
└────────┘ └─────────┘
 (final)     (final)
```

---

## 📈 Estatísticas

| Métrica | Valor |
|---------|-------|
| **Estados** | 8 |
| **Eventos** | 7 |
| **Transições Válidas** | 8 |
| **Estados Finais** | 5 |
| **Caminhos Felizes** | 4 |
| **Testes Criados** | 25 |
| **Cobertura de Estados** | 100% |

---

## 💻 Exemplos de Testes

### Transição Válida
```typescript
test('PENDING → CONFIRMED (instrutor confirma)', () => {
  const machine = new BookingStateMachine(BookingStatus.PENDING);
  
  const result = machine.transition(BookingEvent.INSTRUCTOR_CONFIRMS);
  
  expect(result.success).toBe(true);
  expect(result.newStatus).toBe(BookingStatus.CONFIRMED);
});
```

### Transição Inválida
```typescript
test('PENDING → IN_PROGRESS (pular CONFIRMED)', () => {
  const machine = new BookingStateMachine(BookingStatus.PENDING);
  
  const result = machine.transition(BookingEvent.CLASS_STARTS);
  
  expect(result.success).toBe(false);
  expect(machine.getCurrentStatus()).toBe(BookingStatus.PENDING);
});
```

### Fluxo Completo
```typescript
test('Caminho Feliz Completo', () => {
  const machine = new BookingStateMachine();
  
  machine.transition(BookingEvent.INSTRUCTOR_CONFIRMS);
  expect(machine.getCurrentStatus()).toBe(BookingStatus.CONFIRMED);
  
  machine.transition(BookingEvent.CLASS_STARTS);
  expect(machine.getCurrentStatus()).toBe(BookingStatus.IN_PROGRESS);
  
  machine.transition(BookingEvent.CLASS_ENDS);
  expect(machine.getCurrentStatus()).toBe(BookingStatus.COMPLETED);
  
  expect(machine.isFinalState()).toBe(true);
});
```

---

## 🎯 Tipos de Testes Cobertos

### 1. Transições Válidas (8 testes)
Testa cada transição permitida no diagrama

### 2. Transições Inválidas (4+ testes)
Tenta transições que NÃO devem funcionar:
- Pular estados
- Voltar para trás
- Transitar de estados finais

### 3. Estados Finais (5 testes)
Verifica que estados finais não permitem transições

### 4. Fluxos Completos (4 testes)
Testa caminhos do início ao fim:
- Caminho feliz (tudo certo)
- Caminhos alternativos (cancelamentos, no-show)

### 5. Cobertura (1 teste)
Garante que todos os 8 estados são alcançáveis

---

## 🚀 Como Executar

```bash
# Instalar
npm install

# Testar
npm test

# Coverage
npm test -- --coverage
```

---

## 📚 O que Aprendi

### Modelagem de Estados
- Identificar todos os estados possíveis
- Definir eventos que causam transições
- Mapear transições válidas
- Identificar estados finais

### Cobertura Completa
- **0-switch**: Alcançar cada estado
- **1-switch**: Testar cada transição
- **n-switch**: Testar caminhos completos

### Desafios
- Garantir que não há estados "órfãos"
- Validar que estados finais são realmente finais
- Testar todos os caminhos possíveis (explosão combinatória)

---

## 💼 Diferencial deste Portfolio

**Este projeto demonstra**:
- ✅ Máquina de estados real (não exemplo genérico)
- ✅ Workflow complexo com 8 estados
- ✅ 100% de cobertura de estados
- ✅ Testes de transições válidas E inválidas
- ✅ Fluxos completos end-to-end
- ✅ Código em produção (Vrumi)

---

## 🔍 Técnicas Complementares

**State Transition** funciona bem com:
- **Decision Table**: Para lógica dentro de cada estado
- **Use Case Testing**: Para fluxos de usuário completos
- **Boundary Analysis**: Para tempo de expiração

---

## 🔗 Outros Projetos

- [Particionamento + Valor Limite](https://github.com/felipemsilva2/qa-testes-equivalencia-valor-limite-portfolio) - 53 testes
- [Tabela de Decisão](https://github.com/felipemsilva2/qa-tabela-decisao-portfolio) - 17 testes

---

## 👤 Sobre Mim

**Felipe Silva** - QA Júnior  
Construindo portfolio com técnicas avançadas

- GitHub: [@felipemsilva2](https://github.com/felipemsilva2)
- Email: felipedcl@icloud.com

💬 Feedback é bem-vindo!

---

## 📄 Licença

MIT License

---

**Última Atualização**: 20 de Janeiro de 2026
