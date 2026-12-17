-- ============================================================================
-- PROJETO FINAL INTEGRADOR - PLATAFORMA TECHEVENTS
-- Arquivo: 03_consultas_relatorios.sql
-- Descrição: 10 Consultas Gerenciais (Q01 a Q10) conforme especificação.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Q01: Listar ID, nome, e-mail e perfil dos participantes cujo perfil seja
-- ESTUDANTE ou VIP e cujo e-mail termine com @email.com, ordenados pelo nome.
-- Recursos: WHERE, IN, ILIKE, ORDER BY
-- ----------------------------------------------------------------------------
SELECT
    id_participante,
    nome,
    email,
    perfil
FROM participante
WHERE perfil IN ('ESTUDANTE', 'VIP')
  AND email ILIKE '%@email.com'
ORDER BY nome ASC;

-- ----------------------------------------------------------------------------
-- Q02: Exibir os check-ins realizados contendo nome do participante, título da
-- sessão, data/hora de entrada e a nota de avaliação (exibindo 'Não avaliado'
-- quando for nula).
-- Recursos: INNER JOIN, COALESCE, CAST
-- ----------------------------------------------------------------------------
SELECT
    p.nome AS participante,
    s.titulo AS sessao,
    c.data_hora_entrada,
    COALESCE(CAST(c.nota_avaliacao AS VARCHAR), 'Não avaliado') AS avaliacao
FROM checkin c
INNER JOIN inscricao i    ON i.id_inscricao    = c.id_inscricao
INNER JOIN participante p ON p.id_participante = i.id_participante
INNER JOIN sessao s       ON s.id_sessao       = c.id_sessao
ORDER BY c.data_hora_entrada ASC;

-- ----------------------------------------------------------------------------
-- Q03: Calcular a quantidade de inscrições pagas, o faturamento total e o
-- ticket médio por evento, considerando apenas inscrições com status PAGO e
-- exibindo somente eventos que arrecadaram mais de R$ 500,00.
-- Recursos: GROUP BY, COUNT, SUM, AVG, HAVING
-- ----------------------------------------------------------------------------
SELECT
    e.id_evento,
    e.titulo AS evento,
    COUNT(i.id_inscricao) AS qtd_inscricoes_pagas,
    SUM(i.valor_pago) AS faturamento_total,
    ROUND(AVG(i.valor_pago), 2) AS ticket_medio
FROM evento e
INNER JOIN inscricao i ON i.id_evento = e.id_evento
WHERE i.status_pagamento = 'PAGO'
GROUP BY e.id_evento, e.titulo
HAVING SUM(i.valor_pago) > 500.00
ORDER BY faturamento_total DESC;

-- ----------------------------------------------------------------------------
-- Q04: Gerar a grade completa de palestras com nome do evento, nome da trilha,
-- título da sessão, sala, data/hora, nome do palestrante e papel exercido.
-- Recursos: Múltiplos INNER JOIN (5 tabelas)
-- ----------------------------------------------------------------------------
SELECT
    e.titulo AS evento,
    t.nome AS trilha,
    s.titulo AS sessao,
    s.sala,
    s.data_hora_inicio,
    p.nome AS palestrante,
    sp.papel
FROM evento e
INNER JOIN trilha t              ON t.id_evento       = e.id_evento
INNER JOIN sessao s              ON s.id_trilha       = t.id_trilha
INNER JOIN sessao_palestrante sp ON sp.id_sessao      = s.id_sessao
INNER JOIN participante p        ON p.id_participante = sp.id_participante
ORDER BY e.data_inicio, s.data_hora_inicio, sp.papel;

-- ----------------------------------------------------------------------------
-- Q05: Listar todas as sessões cadastradas (mesmo as que não tiveram público),
-- exibindo o total de check-ins e a média das notas de avaliação.
-- Recursos: LEFT JOIN, COUNT, AVG, GROUP BY
-- ----------------------------------------------------------------------------
SELECT
    s.id_sessao,
    s.titulo AS sessao,
    s.sala,
    COUNT(c.id_checkin) AS total_checkins,
    ROUND(AVG(c.nota_avaliacao), 2) AS media_avaliacao
FROM sessao s
LEFT JOIN checkin c ON c.id_sessao = s.id_sessao
GROUP BY s.id_sessao, s.titulo, s.sala
ORDER BY total_checkins DESC, s.titulo ASC;

-- ----------------------------------------------------------------------------
-- Q06: Identificar os participantes cadastrados na plataforma que nunca
-- realizaram nenhuma inscrição em eventos.
-- Recursos: Anti-Join (LEFT JOIN + IS NULL)
-- ----------------------------------------------------------------------------
SELECT
    p.id_participante,
    p.nome,
    p.email,
    p.perfil
FROM participante p
LEFT JOIN inscricao i ON i.id_participante = p.id_participante
WHERE i.id_inscricao IS NULL
ORDER BY p.nome ASC;

-- ----------------------------------------------------------------------------
-- Q07: Listar todos os participantes e o nome de seu respectivo mentor
-- (exibindo 'Sem mentor atribuído' quando não houver mentor).
-- Recursos: SELF JOIN (LEFT JOIN na própria tabela), COALESCE
-- ----------------------------------------------------------------------------
SELECT
    p.id_participante,
    p.nome AS participante,
    COALESCE(m.nome, 'Sem mentor atribuído') AS mentor
FROM participante p
LEFT JOIN participante m ON m.id_participante = p.id_mentor
ORDER BY p.nome ASC;

-- ----------------------------------------------------------------------------
-- Q08: Listar as sessões cuja capacidade máxima seja estritamente superior à
-- média geral de capacidade de todas as sessões da plataforma.
-- Recursos: Subconsulta Escalar no WHERE
-- ----------------------------------------------------------------------------
SELECT
    id_sessao,
    titulo,
    sala,
    capacidade_maxima
FROM sessao
WHERE capacidade_maxima > (
    SELECT AVG(capacidade_maxima)
    FROM sessao
)
ORDER BY capacidade_maxima DESC;

-- ----------------------------------------------------------------------------
-- Q09: Identificar os participantes com inscrição PAGO no Evento 1 que não
-- efetuaram check-in em nenhuma sessão desse evento.
-- Recursos: Subconsulta Correlacionada com NOT EXISTS
-- ----------------------------------------------------------------------------
SELECT
    p.id_participante,
    p.nome,
    p.email,
    i.id_inscricao
FROM participante p
INNER JOIN inscricao i ON i.id_participante = p.id_participante
WHERE i.id_evento = 1
  AND i.status_pagamento = 'PAGO'
  AND NOT EXISTS (
      SELECT 1
      FROM checkin c
      INNER JOIN sessao s ON s.id_sessao = c.id_sessao
      INNER JOIN trilha t ON t.id_trilha = s.id_trilha
      WHERE c.id_inscricao = i.id_inscricao
        AND t.id_evento = i.id_evento
  )
ORDER BY p.nome ASC;

-- ----------------------------------------------------------------------------
-- Q10: Construir um ranking de engajamento por participante calculando:
-- eventos inscritos ativos (x10 pts), sessões assistidas (x5 pts) e
-- sessões palestras/moderadas (x20 pts).
-- Recursos: CTE (WITH), LEFT JOIN, Expressão Calculada
-- ----------------------------------------------------------------------------
WITH eventos_ativos AS (
    SELECT
        id_participante,
        COUNT(*) AS qtd_eventos_ativos
    FROM inscricao
    WHERE status_pagamento <> 'CANCELADO'
    GROUP BY id_participante
),
sessoes_assistidas AS (
    SELECT
        i.id_participante,
        COUNT(c.id_checkin) AS qtd_sessoes_assistidas
    FROM inscricao i
    INNER JOIN checkin c ON c.id_inscricao = i.id_inscricao
    GROUP BY i.id_participante
),
sessoes_ministradas AS (
    SELECT
        id_participante,
        COUNT(*) AS qtd_sessoes_ministradas
    FROM sessao_palestrante
    GROUP BY id_participante
)
SELECT
    p.id_participante,
    p.nome,
    COALESCE(ea.qtd_eventos_ativos, 0) AS eventos_ativos,
    COALESCE(sa.qtd_sessoes_assistidas, 0) AS sessoes_assistidas,
    COALESCE(sm.qtd_sessoes_ministradas, 0) AS sessoes_ministradas,
    (
        COALESCE(ea.qtd_eventos_ativos, 0) * 10
        + COALESCE(sa.qtd_sessoes_assistidas, 0) * 5
        + COALESCE(sm.qtd_sessoes_ministradas, 0) * 20
    ) AS pontuacao_total
FROM participante p
LEFT JOIN eventos_ativos ea      ON ea.id_participante = p.id_participante
LEFT JOIN sessoes_assistidas sa  ON sa.id_participante = p.id_participante
LEFT JOIN sessoes_ministradas sm ON sm.id_participante = p.id_participante
ORDER BY pontuacao_total DESC, p.nome ASC;
