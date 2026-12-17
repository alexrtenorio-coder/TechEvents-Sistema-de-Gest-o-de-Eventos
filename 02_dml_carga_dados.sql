-- ============================================================================
-- PROJETO FINAL INTEGRADOR - PLATAFORMA TECHEVENTS
-- Arquivo: 02_dml_carga_dados.sql
-- Descrição: Carga de dados consistente dentro de transação explícita.
-- Cobertura de testes:
--   * 12 participantes (com mentores, mentorados e >=1 sem inscrição)
--   * 4 eventos (ENCERRADO, ABERTO, PLANEJADO, CANCELADO)
--   * 6 trilhas
--   * 10 sessões (incluindo sessão sem check-in para validar LEFT JOIN)
--   * 15 inscrições (PAGO, ISENTO, PENDENTE, CANCELADO e pago sem check-in)
--   * 16 check-ins (incluindo registros com nota_avaliacao IS NULL)
-- ============================================================================

BEGIN;

-- 1. PARTICIPANTES (12 registros)
-- Inseridos primeiro sem mentor para respeitar ordem de chaves, e depois atualizados os mentores.
INSERT INTO participante (nome, email, cpf, data_cadastro, perfil, id_mentor) VALUES
('Ana Carolina Silva',      'ana.silva@email.com',      '11122233301', '2025-11-10 09:00:00', 'VIP',       NULL), -- 1 (Mentora)
('Bruno Henrique Costa',    'bruno.costa@email.com',    '11122233302', '2025-11-12 10:15:00', 'COMUM',     NULL), -- 2 (Mentor)
('Camila Ferreira Souza',   'camila.souza@email.com',   '11122233303', '2025-11-15 11:30:00', 'ESTUDANTE', NULL), -- 3
('Diego Almeida Rocha',     'diego.rocha@empresa.com',  '11122233304', '2025-11-20 14:00:00', 'VIP',       NULL), -- 4 (Mentor)
('Eduarda Lima Santos',     'eduarda.lima@email.com',   '11122233305', '2025-12-01 08:45:00', 'ESTUDANTE', NULL), -- 5
('Felipe Martins Oliveira', 'felipe.martins@tech.org',  '11122233306', '2025-12-03 16:20:00', 'COMUM',     NULL), -- 6
('Gabriela Mendes Dias',    'gabriela.dias@email.com',  '11122233307', '2025-12-05 13:10:00', 'VIP',       NULL), -- 7
('Henrique Barbosa Nunes',  'henrique.nunes@email.com', '11122233308', '2025-12-08 17:00:00', 'ESTUDANTE', NULL), -- 8
('Isabela Carvalho Melo',   'isabela.melo@email.com',   '11122233309', '2026-01-04 09:30:00', 'COMUM',     NULL), -- 9
('João Pedro Ribeiro',      'joao.ribeiro@email.com',   '11122233310', '2026-01-07 15:40:00', 'ESTUDANTE', NULL), -- 10
('Larissa Teixeira Gomes',  'larissa.gomes@empresa.com','11122233311', '2026-01-10 10:05:00', 'VIP',       NULL), -- 11
('Marcos Vinícius Prado',   'marcos.prado@email.com',   '11122233312', '2026-01-12 18:25:00', 'ESTUDANTE', NULL); -- 12 (Sem nenhuma inscrição - testa Anti-Join Q06)

-- Atribuição de mentores (autorrelacionamento - RN01)
UPDATE participante SET id_mentor = 1 WHERE id_participante IN (3, 5, 8);
UPDATE participante SET id_mentor = 2 WHERE id_participante IN (6, 9);
UPDATE participante SET id_mentor = 4 WHERE id_participante IN (7, 10, 11);

-- 2. EVENTOS (4 registros)
INSERT INTO evento (titulo, cidade, data_inicio, data_fim, status) VALUES
('TechEvents Summit 2026',      'Curitiba',       '2026-05-15 08:00:00', '2026-05-16 19:00:00', 'ENCERRADO'), -- 1
('Data & AI Conference 2026',   'São Paulo',      '2026-08-20 09:00:00', '2026-08-21 18:30:00', 'ABERTO'),    -- 2
('Cloud Native Day 2026',       'Florianópolis',  '2026-10-10 08:30:00', '2026-10-10 18:00:00', 'PLANEJADO'), -- 3
('Security Forum Legacy 2026',  'Belo Horizonte', '2026-03-05 09:00:00', '2026-03-05 17:00:00', 'CANCELADO'); -- 4

-- 3. TRILHAS (6 registros)
INSERT INTO trilha (id_evento, nome, descricao) VALUES
(1, 'Engenharia de Dados',     'Pipelines, modelagem relacional, SQL avançado e lakehouse.'),           -- 1
(1, 'Arquitetura de Software', 'Microsserviços, mensageria e resiliência em larga escala.'),            -- 2
(2, 'Inteligência Artificial', 'LLMs, agentes autônomos e MLOps em produção.'),                         -- 3
(2, 'Analytics e BI',          'Visualização de dados, métricas de negócio e tomada de decisão.'),      -- 4
(3, 'DevOps e Cloud',          'Kubernetes, Terraform, observabilidade e FinOps.'),                     -- 5
(4, 'Cibersegurança',          'AppSec, Zero Trust e resposta a incidentes.');                          -- 6

-- 4. SESSÕES (10 registros - sendo a sessão 10 sem check-ins para validar LEFT JOIN)
INSERT INTO sessao (id_trilha, titulo, sala, data_hora_inicio, duracao_minutos, capacidade_maxima) VALUES
(1, 'Modelagem Relacional e 3FN na Prática',      'Auditório A', '2026-05-15 09:00:00', 60, 120), -- 1
(1, 'Otimização de Consultas SQL no PostgreSQL',  'Auditório A', '2026-05-15 11:00:00', 60, 100), -- 2
(2, 'Arquitetura Orientada a Eventos',            'Sala 201',    '2026-05-15 14:00:00', 90,  80), -- 3
(2, 'Painel: Desafios de Escala em 2026',         'Auditório B', '2026-05-16 10:00:00', 60, 150), -- 4
(3, 'Construindo Aplicações com LLMs',            'Auditório Principal', '2026-08-20 09:30:00', 60, 200), -- 5
(3, 'MLOps do Notebook à Produção',               'Sala 102',    '2026-08-20 14:00:00', 60,  70), -- 6
(4, 'Data Storytelling para Executivos',          'Sala 103',    '2026-08-21 10:00:00', 45,  60), -- 7
(5, 'Kubernetes em Alta Disponibilidade',         'Auditório Sul','2026-10-10 09:00:00', 90, 110), -- 8
(5, 'Observabilidade com OpenTelemetry',          'Sala 301',    '2026-10-10 13:30:00', 60,  50), -- 9
(6, 'Defesa em Profundidade (Evento Cancelado)',  'Sala Sec 1',  '2026-03-05 10:00:00', 60,  40); -- 10 (sem check-ins)

-- 5. ALOCAÇÃO DE PALESTRANTES (sessao_palestrante - N:N)
INSERT INTO sessao_palestrante (id_sessao, id_participante, papel) VALUES
(1, 1, 'PALESTRANTE'),
(2, 1, 'PALESTRANTE'),
(2, 2, 'MODERADOR'),
(3, 4, 'PALESTRANTE'),
(4, 1, 'PAINELISTA'),
(4, 4, 'PAINELISTA'),
(4, 2, 'MODERADOR'),
(5, 4, 'PALESTRANTE'),
(6, 2, 'PALESTRANTE'),
(7, 7, 'PALESTRANTE'),
(8, 11, 'PALESTRANTE'),
(9, 6, 'PALESTRANTE'),
(10, 4, 'PALESTRANTE');

-- 6. INSCRIÇÕES (15 registros)
-- Evento 1 arrecada > R$ 500,00 (4 pagas = 1.050,00)
-- Evento 2 arrecada > R$ 500,00 (3 pagas = 900,00)
-- Evento 3 arrecada <= R$ 500,00 (1 paga = 150,00)
-- Participante 10 tem inscrição PAGO no Evento 1, mas SEM check-in (testa Q09!)
-- Participante 12 não tem nenhuma inscrição (testa Q06!)
INSERT INTO inscricao (id_participante, id_evento, data_inscricao, valor_pago, status_pagamento) VALUES
(1,  1, '2026-04-01 10:00:00', 300.00, 'PAGO'),      -- 1
(2,  1, '2026-04-02 11:00:00',   0.00, 'ISENTO'),    -- 2
(3,  1, '2026-04-03 12:00:00', 150.00, 'PAGO'),      -- 3
(4,  1, '2026-04-04 14:00:00', 300.00, 'PAGO'),      -- 4
(5,  1, '2026-04-05 15:00:00', 150.00, 'PENDENTE'),  -- 5
(6,  1, '2026-04-06 16:00:00', 250.00, 'CANCELADO'), -- 6
(7,  1, '2026-04-07 17:00:00', 300.00, 'PAGO'),      -- 7
(10, 1, '2026-04-08 09:30:00', 300.00, 'PAGO'),      -- 8 (PAGO no Evento 1 sem check-in -> Q09)
(1,  2, '2026-06-10 10:00:00', 350.00, 'PAGO'),      -- 9
(3,  2, '2026-06-12 11:20:00', 200.00, 'PAGO'),      -- 10
(8,  2, '2026-06-14 14:15:00', 350.00, 'PAGO'),      -- 11
(9,  2, '2026-06-15 16:00:00',   0.00, 'ISENTO'),    -- 12
(6,  3, '2026-07-01 09:00:00', 150.00, 'PAGO'),      -- 13
(11, 3, '2026-07-02 10:30:00', 150.00, 'PENDENTE'),  -- 14
(4,  4, '2026-02-01 08:00:00', 200.00, 'CANCELADO'); -- 15

-- 7. CHECK-INS (16 registros - incluindo nota_avaliacao IS NULL)
INSERT INTO checkin (id_inscricao, id_sessao, data_hora_entrada, nota_avaliacao) VALUES
(1,  1, '2026-05-15 08:55:00', 5),
(1,  2, '2026-05-15 10:58:00', 5),
(1,  4, '2026-05-16 09:50:00', NULL), -- Nota nula (testa COALESCE Q02)
(2,  1, '2026-05-15 08:59:00', 4),
(2,  3, '2026-05-15 13:55:00', 5),
(3,  1, '2026-05-15 09:02:00', 5),
(3,  2, '2026-05-15 11:01:00', NULL), -- Nota nula
(4,  3, '2026-05-15 13:58:00', 4),
(4,  4, '2026-05-16 09:55:00', 5),
(7,  1, '2026-05-15 08:57:00', 5),
(7,  2, '2026-05-15 11:00:00', 4),
(9,  5, '2026-08-20 09:20:00', 5),
(9,  7, '2026-08-21 09:55:00', NULL), -- Nota nula
(10, 5, '2026-08-20 09:25:00', 4),
(11, 6, '2026-08-20 13:50:00', 5),
(12, 7, '2026-08-21 09:58:00', 3);

COMMIT;
