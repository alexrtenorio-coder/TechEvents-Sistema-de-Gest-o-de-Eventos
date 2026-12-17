# TechEvents — Sistema de Gestão de Eventos

Projeto final integrador do curso **Programador de Sistemas** (**SENAI**), desenvolvido para consolidar os fundamentos de **Bancos de Dados Relacionais e Linguagem SQL** (Aulas 01 a 07) por meio de modelagem conceitual, normalização até a **3ª Forma Normal (3FN)**, implementação física em **PostgreSQL**, carga transacional de dados, consultas analíticas e interface web interativa[cite: 1, 2, 3, 4].

## Escopo e Regras de Negócio (RN01 a RN06)
* **RN01 — Participantes e Mentoria:** cadastro com e-mail e CPF únicos (11 dígitos), perfil (`ESTUDANTE`, `COMUM`, `VIP`) e autorrelacionamento opcional de mentoria sem auto-mentoria[cite: 1, 2, 10].
* **RN02 — Eventos e Trilhas:** eventos com datas válidas (`data_fim >= data_inicio`), status (`PLANEJADO`, `ABERTO`, `ENCERRADO`, `CANCELADO`) e trilhas com nomes únicos por evento[cite: 1, 2, 10].
* **RN03 — Sessões:** sessões vinculadas a trilhas com sala, data/hora de início, duração (`> 0`) e capacidade máxima (`> 0`)[cite: 1, 2, 10].
* **RN04 — Alocação de Palestrantes (N:N):** relacionamento muitos-para-muitos entre sessões e participantes nos papéis `PALESTRANTE`, `MODERADOR` e `PAINELISTA`[cite: 1, 2, 10].
* **RN05 — Inscrições:** controle de `valor_pago` (`>= 0`), `status_pagamento` (`PENDENTE`, `PAGO`, `ISENTO`, `CANCELADO`) e unicidade de inscrição ativa por participante/evento[cite: 1, 2, 10].
* **RN06 — Check-in e Avaliação:** registro de presença por inscrição e sessão sem duplicidade, com avaliação opcional de `1` a `5` (`NULL` quando não avaliado)[cite: 1, 2, 10].

## Estrutura do Repositório
* `00_modelo_conceitual.pdf` — Diagrama Entidade-Relacionamento (DER) com entidades, atributos, cardinalidades, tabela associativa N:N e autorrelacionamento de mentoria[cite: 2, 7].
* `00_memorial_3fn.pdf` — Mapeamento lógico, verificação formal de **1FN**, **2FN** e **3FN** e justificativas de integridade[cite: 2, 6].
* `01_ddl_techevents.sql` — Script DDL para PostgreSQL com `DROP TABLE IF EXISTS ... CASCADE`, tipos precisos, `CHECK`, `UNIQUE`, `DEFAULT`, políticas `ON DELETE` e índice único parcial para inscrições ativas[cite: 2, 10].
* `02_dml_carga_dados.sql` — Script DML dentro de transação explícita (`BEGIN; ... COMMIT;`) cobrindo cenários normais e casos de borda[cite: 2, 9].
* `03_consultas_relatorios.sql` — Implementação das 10 consultas obrigatórias (**Q01 a Q10**) utilizando filtros, joins (`INNER`, `LEFT`, Anti-Join, `SELF JOIN`), agregações (`GROUP BY`/`HAVING`), subconsultas e `CTE`[cite: 2, 3, 8].
* `TechEventsApp.jsx` — Aplicação front-end interativa em React para gestão, visualização e relatórios do sistema[cite: 1].

## Como Executar no PostgreSQL (DBeaver)
1. Crie a base de dados `techevents_db` no PostgreSQL e abra uma sessão ligada a ela[cite: 2].
2. Execute `01_ddl_techevents.sql` para criar o esquema, as restrições e os índices[cite: 2, 10].
3. Execute `02_dml_carga_dados.sql` para popular a base dentro da transação[cite: 2, 9].
4. Execute `03_consultas_relatorios.sql` para rodar as consultas analíticas de **Q01** a **Q10**[cite: 2, 3, 8].

## Como Rodar o `TechEventsApp.jsx` Localmente
1. Certifique-se de ter o **Node.js** instalado na máquina.
2. Crie um projeto React com Vite (caso ainda não tenha um):
   ```bash
   npm create vite@latest techevents-web -- --template react
   cd techevents-web
   npm install
Instale as dependências usadas na interface (como lucide-react para ícones, se aplicável ao seu ambiente):
npm install lucide-react

Copie o arquivo TechEventsApp.jsx para dentro da pasta src/ e importe-o no src/App.jsx (substituindo o conteúdo padrão por export { default } from './TechEventsApp';).

Inicie o servidor de desenvolvimento:
npm run dev

Acesse a URL exibida no terminal (geralmente http://localhost:5173) no navegador.

## 📸 Telas do Sistema

### Dashboard
![Dashboard TechEvents](screenshots/dashboard.png)

### Participantes
![Participantes TechEvents](screenshots/participantes.png)

### Eventos & Trilhas
![Eventos e Trilhas TechEvents](screenshots/eventos-trilhas.png)

### Sessões & Palestrantes
![Sessões e Palestrantes TechEvents](screenshots/sessoes.png)

### Inscrições
![Inscrições TechEvents](screenshots/inscricoes.png)

### Consultas SQL (Q01 a Q10)
![Consultas SQL TechEvents](screenshots/consultas-sql.png)

Aluno: Alex Rogério
