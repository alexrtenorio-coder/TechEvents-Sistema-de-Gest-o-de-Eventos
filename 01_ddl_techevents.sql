-- ============================================================================
-- PROJETO FINAL INTEGRADOR - PLATAFORMA TECHEVENTS
-- Arquivo: 01_ddl_techevents.sql
-- SGBD: PostgreSQL (12+)
-- Descrição: Criação do esquema físico, tabelas, constraints e índices.
-- ============================================================================

-- Limpeza segura para permitir reexecução limpa do script
DROP TABLE IF EXISTS checkin CASCADE;
DROP TABLE IF EXISTS inscricao CASCADE;
DROP TABLE IF EXISTS sessao_palestrante CASCADE;
DROP TABLE IF EXISTS sessao CASCADE;
DROP TABLE IF EXISTS trilha CASCADE;
DROP TABLE IF EXISTS evento CASCADE;
DROP TABLE IF EXISTS participante CASCADE;

-- ============================================================================
-- 1. TABELA: participante (RN01)
-- Autorrelacionamento opcional de mentoria (id_mentor -> participante.id_participante)
-- ============================================================================
CREATE TABLE participante (
    id_participante   BIGSERIAL       PRIMARY KEY,
    nome              VARCHAR(150)    NOT NULL,
    email             VARCHAR(150)    NOT NULL,
    cpf               CHAR(11)        NOT NULL,
    data_cadastro     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    perfil            VARCHAR(20)     NOT NULL DEFAULT 'COMUM',
    id_mentor         BIGINT          NULL,

    -- Restrições de unicidade
    CONSTRAINT uq_participante_email UNIQUE (email),
    CONSTRAINT uq_participante_cpf   UNIQUE (cpf),

    -- Restrições de domínio e integridade semântica
    CONSTRAINT ck_participante_cpf_formato
        CHECK (cpf ~ '^[0-9]{11}$'),
    CONSTRAINT ck_participante_perfil
        CHECK (perfil IN ('ESTUDANTE', 'COMUM', 'VIP')),
    CONSTRAINT ck_participante_automentoria
        CHECK (id_mentor IS NULL OR id_mentor <> id_participante),

    -- Autorrelacionamento: se um mentor for removido, o mentorado apenas fica sem mentor (SET NULL)
    CONSTRAINT fk_participante_mentor
        FOREIGN KEY (id_mentor)
        REFERENCES participante (id_participante)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);

-- ============================================================================
-- 2. TABELA: evento (RN02)
-- ============================================================================
CREATE TABLE evento (
    id_evento         BIGSERIAL       PRIMARY KEY,
    titulo            VARCHAR(200)    NOT NULL,
    cidade            VARCHAR(100)    NOT NULL,
    data_inicio       TIMESTAMP       NOT NULL,
    data_fim          TIMESTAMP       NOT NULL,
    status            VARCHAR(20)     NOT NULL DEFAULT 'PLANEJADO',

    CONSTRAINT ck_evento_datas
        CHECK (data_fim >= data_inicio),
    CONSTRAINT ck_evento_status
        CHECK (status IN ('PLANEJADO', 'ABERTO', 'ENCERRADO', 'CANCELADO'))
);

-- ============================================================================
-- 3. TABELA: trilha (RN02)
-- Nomes de trilhas devem ser únicos dentro de um mesmo evento.
-- ============================================================================
CREATE TABLE trilha (
    id_trilha         BIGSERIAL       PRIMARY KEY,
    id_evento         BIGINT          NOT NULL,
    nome              VARCHAR(120)    NOT NULL,
    descricao         TEXT            NULL,

    CONSTRAINT uq_trilha_evento_nome UNIQUE (id_evento, nome),

    -- Se um evento for excluído, suas trilhas também são removidas (CASCADE)
    CONSTRAINT fk_trilha_evento
        FOREIGN KEY (id_evento)
        REFERENCES evento (id_evento)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

-- ============================================================================
-- 4. TABELA: sessao (RN03)
-- ============================================================================
CREATE TABLE sessao (
    id_sessao          BIGSERIAL       PRIMARY KEY,
    id_trilha          BIGINT          NOT NULL,
    titulo             VARCHAR(200)    NOT NULL,
    sala               VARCHAR(80)     NOT NULL,
    data_hora_inicio   TIMESTAMP       NOT NULL,
    duracao_minutos    INTEGER         NOT NULL,
    capacidade_maxima  INTEGER         NOT NULL,

    CONSTRAINT ck_sessao_duracao
        CHECK (duracao_minutos > 0),
    CONSTRAINT ck_sessao_capacidade
        CHECK (capacidade_maxima > 0),

    -- Se a trilha for excluída, suas sessões perdem o contexto e são excluídas (CASCADE)
    CONSTRAINT fk_sessao_trilha
        FOREIGN KEY (id_trilha)
        REFERENCES trilha (id_trilha)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);

-- ============================================================================
-- 5. TABELA ASSOCIATIVA: sessao_palestrante (RN04 - Relacionamento N:N)
-- ============================================================================
CREATE TABLE sessao_palestrante (
    id_sessao          BIGINT          NOT NULL,
    id_participante    BIGINT          NOT NULL,
    papel              VARCHAR(20)     NOT NULL,

    CONSTRAINT pk_sessao_palestrante PRIMARY KEY (id_sessao, id_participante),

    CONSTRAINT ck_sessao_palestrante_papel
        CHECK (papel IN ('PALESTRANTE', 'MODERADOR', 'PAINELISTA')),

    -- Remoção da sessão remove a alocação de palestrantes (CASCADE)
    CONSTRAINT fk_sp_sessao
        FOREIGN KEY (id_sessao)
        REFERENCES sessao (id_sessao)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    -- Impede exclusão acidental de participante que esteja alocado em sessões (RESTRICT)
    CONSTRAINT fk_sp_participante
        FOREIGN KEY (id_participante)
        REFERENCES participante (id_participante)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- ============================================================================
-- 6. TABELA: inscricao (RN05)
-- Regra crítica: um participante não pode possuir duas inscrições ativas
-- (status <> 'CANCELADO') no mesmo evento. Implementada via índice único parcial.
-- ============================================================================
CREATE TABLE inscricao (
    id_inscricao       BIGSERIAL       PRIMARY KEY,
    id_participante    BIGINT          NOT NULL,
    id_evento          BIGINT          NOT NULL,
    data_inscricao     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    valor_pago         NUMERIC(10, 2)  NOT NULL DEFAULT 0.00,
    status_pagamento   VARCHAR(20)     NOT NULL DEFAULT 'PENDENTE',

    CONSTRAINT ck_inscricao_valor_pago
        CHECK (valor_pago >= 0),
    CONSTRAINT ck_inscricao_status_pagamento
        CHECK (status_pagamento IN ('PENDENTE', 'PAGO', 'ISENTO', 'CANCELADO')),

    -- Preserva histórico financeiro/acadêmico (RESTRICT)
    CONSTRAINT fk_inscricao_participante
        FOREIGN KEY (id_participante)
        REFERENCES participante (id_participante)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_inscricao_evento
        FOREIGN KEY (id_evento)
        REFERENCES evento (id_evento)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- Índice único parcial garantindo no máximo 1 inscrição ativa por participante/evento
CREATE UNIQUE INDEX uq_inscricao_ativa_participante_evento
    ON inscricao (id_participante, id_evento)
    WHERE status_pagamento <> 'CANCELADO';

-- ============================================================================
-- 7. TABELA: checkin (RN06)
-- Não é permitido check-in duplicado na mesma sessão para a mesma inscrição.
-- ============================================================================
CREATE TABLE checkin (
    id_checkin         BIGSERIAL       PRIMARY KEY,
    id_inscricao       BIGINT          NOT NULL,
    id_sessao          BIGINT          NOT NULL,
    data_hora_entrada  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    nota_avaliacao     SMALLINT        NULL,

    CONSTRAINT uq_checkin_inscricao_sessao UNIQUE (id_inscricao, id_sessao),

    CONSTRAINT ck_checkin_nota_avaliacao
        CHECK (nota_avaliacao IS NULL OR (nota_avaliacao BETWEEN 1 AND 5)),

    -- Se uma inscrição for excluída, seus check-ins são removidos (CASCADE)
    CONSTRAINT fk_checkin_inscricao
        FOREIGN KEY (id_inscricao)
        REFERENCES inscricao (id_inscricao)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    -- Impede excluir sessão que já possui registros históricos de presença (RESTRICT)
    CONSTRAINT fk_checkin_sessao
        FOREIGN KEY (id_sessao)
        REFERENCES sessao (id_sessao)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

-- ============================================================================
-- JUSTIFICATIVA RESUMIDA DAS POLÍTICAS ON DELETE:
-- - SET NULL (participante.id_mentor): mantém o cadastro do mentorado caso o mentor saia.
-- - CASCADE (trilha->evento, sessao->trilha, sessao_palestrante->sessao, checkin->inscricao):
--   entidades estritamente dependentes que não fazem sentido sem o registro pai.
-- - RESTRICT (inscricao->participante/evento, sp->participante, checkin->sessao):
--   protege histórico financeiro, alocações e registros de presença contra exclusão acidental.
-- ============================================================================
