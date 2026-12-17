import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
} from 'firebase/firestore';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Presentation,
  Ticket,
  CheckCircle2,
  Database,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Search,
  AlertCircle,
  Check,
  X,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Star,
  Award,
  TrendingUp,
  Layers,
  Mic,
  Menu,
  Code2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

// ============================================================================
// CONFIGURAÇÃO FIREBASE (Global Variables do Ambiente)
// ============================================================================
const firebaseConfig = JSON.parse(
  typeof __firebase_config !== 'undefined' ? __firebase_config : '{}'
);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'techevents-default';

const publicCol = (name) =>
  collection(db, 'artifacts', appId, 'public', 'data', name);
const publicDoc = (name, id) =>
  doc(db, 'artifacts', appId, 'public', 'data', name, String(id));

// ============================================================================
// DADOS INICIAIS (SEED) EXATOS DO PROJETO 02_dml_carga_dados.sql
// ============================================================================
const SEED_DATA = {
  participantes: [
    { id: '1', nome: 'Ana Carolina Silva', email: 'ana.silva@email.com', cpf: '11122233301', data_cadastro: '2025-11-10T09:00', perfil: 'VIP', id_mentor: null },
    { id: '2', nome: 'Bruno Henrique Costa', email: 'bruno.costa@email.com', cpf: '11122233302', data_cadastro: '2025-11-12T10:15', perfil: 'COMUM', id_mentor: null },
    { id: '3', nome: 'Camila Ferreira Souza', email: 'camila.souza@email.com', cpf: '11122233303', data_cadastro: '2025-11-15T11:30', perfil: 'ESTUDANTE', id_mentor: '1' },
    { id: '4', nome: 'Diego Almeida Rocha', email: 'diego.rocha@empresa.com', cpf: '11122233304', data_cadastro: '2025-11-20T14:00', perfil: 'VIP', id_mentor: null },
    { id: '5', nome: 'Eduarda Lima Santos', email: 'eduarda.lima@email.com', cpf: '11122233305', data_cadastro: '2025-12-01T08:45', perfil: 'ESTUDANTE', id_mentor: '1' },
    { id: '6', nome: 'Felipe Martins Oliveira', email: 'felipe.martins@tech.org', cpf: '11122233306', data_cadastro: '2025-12-03T16:20', perfil: 'COMUM', id_mentor: '2' },
    { id: '7', nome: 'Gabriela Mendes Dias', email: 'gabriela.dias@email.com', cpf: '11122233307', data_cadastro: '2025-12-05T13:10', perfil: 'VIP', id_mentor: '4' },
    { id: '8', nome: 'Henrique Barbosa Nunes', email: 'henrique.nunes@email.com', cpf: '11122233308', data_cadastro: '2025-12-08T17:00', perfil: 'ESTUDANTE', id_mentor: '1' },
    { id: '9', nome: 'Isabela Carvalho Melo', email: 'isabela.melo@email.com', cpf: '11122233309', data_cadastro: '2026-01-04T09:30', perfil: 'COMUM', id_mentor: '2' },
    { id: '10', nome: 'João Pedro Ribeiro', email: 'joao.ribeiro@email.com', cpf: '11122233310', data_cadastro: '2026-01-07T15:40', perfil: 'ESTUDANTE', id_mentor: '4' },
    { id: '11', nome: 'Larissa Teixeira Gomes', email: 'larissa.gomes@empresa.com', cpf: '11122233311', data_cadastro: '2026-01-10T10:05', perfil: 'VIP', id_mentor: '4' },
    { id: '12', nome: 'Marcos Vinícius Prado', email: 'marcos.prado@email.com', cpf: '11122233312', data_cadastro: '2026-01-12T18:25', perfil: 'ESTUDANTE', id_mentor: null },
  ],
  eventos: [
    { id: '1', titulo: 'TechEvents Summit 2026', cidade: 'Curitiba', data_inicio: '2026-05-15T08:00', data_fim: '2026-05-16T19:00', status: 'ENCERRADO' },
    { id: '2', titulo: 'Data & AI Conference 2026', cidade: 'São Paulo', data_inicio: '2026-08-20T09:00', data_fim: '2026-08-21T18:30', status: 'ABERTO' },
    { id: '3', titulo: 'Cloud Native Day 2026', cidade: 'Florianópolis', data_inicio: '2026-10-10T08:30', data_fim: '2026-10-10T18:00', status: 'PLANEJADO' },
    { id: '4', titulo: 'Security Forum Legacy 2026', cidade: 'Belo Horizonte', data_inicio: '2026-03-05T09:00', data_fim: '2026-03-05T17:00', status: 'CANCELADO' },
  ],
  trilhas: [
    { id: '1', id_evento: '1', nome: 'Engenharia de Dados', descricao: 'Pipelines, modelagem relacional, SQL avançado e lakehouse.' },
    { id: '2', id_evento: '1', nome: 'Arquitetura de Software', descricao: 'Microsserviços, mensageria e resiliência em larga escala.' },
    { id: '3', id_evento: '2', nome: 'Inteligência Artificial', descricao: 'LLMs, agentes autônomos e MLOps em produção.' },
    { id: '4', id_evento: '2', nome: 'Analytics e BI', descricao: 'Visualização de dados, métricas de negócio e tomada de decisão.' },
    { id: '5', id_evento: '3', nome: 'DevOps e Cloud', descricao: 'Kubernetes, Terraform, observabilidade e FinOps.' },
    { id: '6', id_evento: '4', nome: 'Cibersegurança', descricao: 'AppSec, Zero Trust e resposta a incidentes.' },
  ],
  sessoes: [
    { id: '1', id_trilha: '1', titulo: 'Modelagem Relacional e 3FN na Prática', sala: 'Auditório A', data_hora_inicio: '2026-05-15T09:00', duracao_minutos: 60, capacidade_maxima: 120 },
    { id: '2', id_trilha: '1', titulo: 'Otimização de Consultas SQL no PostgreSQL', sala: 'Auditório A', data_hora_inicio: '2026-05-15T11:00', duracao_minutos: 60, capacidade_maxima: 100 },
    { id: '3', id_trilha: '2', titulo: 'Arquitetura Orientada a Eventos', sala: 'Sala 201', data_hora_inicio: '2026-05-15T14:00', duracao_minutos: 90, capacidade_maxima: 80 },
    { id: '4', id_trilha: '2', titulo: 'Painel: Desafios de Escala em 2026', sala: 'Auditório B', data_hora_inicio: '2026-05-16T10:00', duracao_minutos: 60, capacidade_maxima: 150 },
    { id: '5', id_trilha: '3', titulo: 'Construindo Aplicações com LLMs', sala: 'Auditório Principal', data_hora_inicio: '2026-08-20T09:30', duracao_minutos: 60, capacidade_maxima: 200 },
    { id: '6', id_trilha: '3', titulo: 'MLOps do Notebook à Produção', sala: 'Sala 102', data_hora_inicio: '2026-08-20T14:00', duracao_minutos: 60, capacidade_maxima: 70 },
    { id: '7', id_trilha: '4', titulo: 'Data Storytelling para Executivos', sala: 'Sala 103', data_hora_inicio: '2026-08-21T10:00', duracao_minutos: 45, capacidade_maxima: 60 },
    { id: '8', id_trilha: '5', titulo: 'Kubernetes em Alta Disponibilidade', sala: 'Auditório Sul', data_hora_inicio: '2026-10-10T09:00', duracao_minutos: 90, capacidade_maxima: 110 },
    { id: '9', id_trilha: '5', titulo: 'Observabilidade com OpenTelemetry', sala: 'Sala 301', data_hora_inicio: '2026-10-10T13:30', duracao_minutos: 60, capacidade_maxima: 50 },
    { id: '10', id_trilha: '6', titulo: 'Defesa em Profundidade (Evento Cancelado)', sala: 'Sala Sec 1', data_hora_inicio: '2026-03-05T10:00', duracao_minutos: 60, capacidade_maxima: 40 },
  ],
  alocacoes: [
    { id: '1_1', id_sessao: '1', id_participante: '1', papel: 'PALESTRANTE' },
    { id: '2_1', id_sessao: '2', id_participante: '1', papel: 'PALESTRANTE' },
    { id: '2_2', id_sessao: '2', id_participante: '2', papel: 'MODERADOR' },
    { id: '3_4', id_sessao: '3', id_participante: '4', papel: 'PALESTRANTE' },
    { id: '4_1', id_sessao: '4', id_participante: '1', papel: 'PAINELISTA' },
    { id: '4_4', id_sessao: '4', id_participante: '4', papel: 'PAINELISTA' },
    { id: '4_2', id_sessao: '4', id_participante: '2', papel: 'MODERADOR' },
    { id: '5_4', id_sessao: '5', id_participante: '4', papel: 'PALESTRANTE' },
    { id: '6_2', id_sessao: '6', id_participante: '2', papel: 'PALESTRANTE' },
    { id: '7_7', id_sessao: '7', id_participante: '7', papel: 'PALESTRANTE' },
    { id: '8_11', id_sessao: '8', id_participante: '11', papel: 'PALESTRANTE' },
    { id: '9_6', id_sessao: '9', id_participante: '6', papel: 'PALESTRANTE' },
    { id: '10_4', id_sessao: '10', id_participante: '4', papel: 'PALESTRANTE' },
  ],
  inscricoes: [
    { id: '1', id_participante: '1', id_evento: '1', data_inscricao: '2026-04-01T10:00', valor_pago: 300.0, status_pagamento: 'PAGO' },
    { id: '2', id_participante: '2', id_evento: '1', data_inscricao: '2026-04-02T11:00', valor_pago: 0.0, status_pagamento: 'ISENTO' },
    { id: '3', id_participante: '3', id_evento: '1', data_inscricao: '2026-04-03T12:00', valor_pago: 150.0, status_pagamento: 'PAGO' },
    { id: '4', id_participante: '4', id_evento: '1', data_inscricao: '2026-04-04T14:00', valor_pago: 300.0, status_pagamento: 'PAGO' },
    { id: '5', id_participante: '5', id_evento: '1', data_inscricao: '2026-04-05T15:00', valor_pago: 150.0, status_pagamento: 'PENDENTE' },
    { id: '6', id_participante: '6', id_evento: '1', data_inscricao: '2026-04-06T16:00', valor_pago: 250.0, status_pagamento: 'CANCELADO' },
    { id: '7', id_participante: '7', id_evento: '1', data_inscricao: '2026-04-07T17:00', valor_pago: 300.0, status_pagamento: 'PAGO' },
    { id: '8', id_participante: '10', id_evento: '1', data_inscricao: '2026-04-08T09:30', valor_pago: 300.0, status_pagamento: 'PAGO' },
    { id: '9', id_participante: '1', id_evento: '2', data_inscricao: '2026-06-10T10:00', valor_pago: 350.0, status_pagamento: 'PAGO' },
    { id: '10', id_participante: '3', id_evento: '2', data_inscricao: '2026-06-12T11:20', valor_pago: 200.0, status_pagamento: 'PAGO' },
    { id: '11', id_participante: '8', id_evento: '2', data_inscricao: '2026-06-14T14:15', valor_pago: 350.0, status_pagamento: 'PAGO' },
    { id: '12', id_participante: '9', id_evento: '2', data_inscricao: '2026-06-15T16:00', valor_pago: 0.0, status_pagamento: 'ISENTO' },
    { id: '13', id_participante: '6', id_evento: '3', data_inscricao: '2026-07-01T09:00', valor_pago: 150.0, status_pagamento: 'PAGO' },
    { id: '14', id_participante: '11', id_evento: '3', data_inscricao: '2026-07-02T10:30', valor_pago: 150.0, status_pagamento: 'PENDENTE' },
    { id: '15', id_participante: '4', id_evento: '4', data_inscricao: '2026-02-01T08:00', valor_pago: 200.0, status_pagamento: 'CANCELADO' },
  ],
  checkins: [
    { id: '1', id_inscricao: '1', id_sessao: '1', data_hora_entrada: '2026-05-15T08:55', nota_avaliacao: 5 },
    { id: '2', id_inscricao: '1', id_sessao: '2', data_hora_entrada: '2026-05-15T10:58', nota_avaliacao: 5 },
    { id: '3', id_inscricao: '1', id_sessao: '4', data_hora_entrada: '2026-05-16T09:50', nota_avaliacao: null },
    { id: '4', id_inscricao: '2', id_sessao: '1', data_hora_entrada: '2026-05-15T08:59', nota_avaliacao: 4 },
    { id: '5', id_inscricao: '2', id_sessao: '3', data_hora_entrada: '2026-05-15T13:55', nota_avaliacao: 5 },
    { id: '6', id_inscricao: '3', id_sessao: '1', data_hora_entrada: '2026-05-15T09:02', nota_avaliacao: 5 },
    { id: '7', id_inscricao: '3', id_sessao: '2', data_hora_entrada: '2026-05-15T11:01', nota_avaliacao: null },
    { id: '8', id_inscricao: '4', id_sessao: '3', data_hora_entrada: '2026-05-15T13:58', nota_avaliacao: 4 },
    { id: '9', id_inscricao: '4', id_sessao: '4', data_hora_entrada: '2026-05-16T09:55', nota_avaliacao: 5 },
    { id: '10', id_inscricao: '7', id_sessao: '1', data_hora_entrada: '2026-05-15T08:57', nota_avaliacao: 5 },
    { id: '11', id_inscricao: '7', id_sessao: '2', data_hora_entrada: '2026-05-15T11:00', nota_avaliacao: 4 },
    { id: '12', id_inscricao: '9', id_sessao: '5', data_hora_entrada: '2026-08-20T09:20', nota_avaliacao: 5 },
    { id: '13', id_inscricao: '9', id_sessao: '7', data_hora_entrada: '2026-08-21T09:55', nota_avaliacao: null },
    { id: '14', id_inscricao: '10', id_sessao: '5', data_hora_entrada: '2026-08-20T09:25', nota_avaliacao: 4 },
    { id: '15', id_inscricao: '11', id_sessao: '6', data_hora_entrada: '2026-08-20T13:50', nota_avaliacao: 5 },
    { id: '16', id_inscricao: '12', id_sessao: '7', data_hora_entrada: '2026-08-21T09:58', nota_avaliacao: 3 },
  ],
};

// ============================================================================
// SQL SNIPPETS (Q01 a Q10)
// ============================================================================
const SQL_QUERIES_META = [
  {
    code: 'Q01',
    title: 'Participantes ESTUDANTE ou VIP (@email.com)',
    resources: 'WHERE, IN, ILIKE, ORDER BY',
    sql: `SELECT id_participante, nome, email, perfil
FROM participante
WHERE perfil IN ('ESTUDANTE', 'VIP')
  AND email ILIKE '%@email.com'
ORDER BY nome ASC;`,
  },
  {
    code: 'Q02',
    title: "Check-ins realizados (com 'Não avaliado')",
    resources: 'INNER JOIN, COALESCE, CAST',
    sql: `SELECT p.nome AS participante, s.titulo AS sessao, c.data_hora_entrada,
       COALESCE(CAST(c.nota_avaliacao AS VARCHAR), 'Não avaliado') AS avaliacao
FROM checkin c
INNER JOIN inscricao i    ON i.id_inscricao    = c.id_inscricao
INNER JOIN participante p ON p.id_participante = i.id_participante
INNER JOIN sessao s       ON s.id_sessao       = c.id_sessao
ORDER BY c.data_hora_entrada ASC;`,
  },
  {
    code: 'Q03',
    title: 'Faturamento e Ticket Médio (> R$ 500,00)',
    resources: 'GROUP BY, COUNT, SUM, AVG, HAVING',
    sql: `SELECT e.id_evento, e.titulo AS evento,
       COUNT(i.id_inscricao) AS qtd_inscricoes_pagas,
       SUM(i.valor_pago) AS faturamento_total,
       ROUND(AVG(i.valor_pago), 2) AS ticket_medio
FROM evento e
INNER JOIN inscricao i ON i.id_evento = e.id_evento
WHERE i.status_pagamento = 'PAGO'
GROUP BY e.id_evento, e.titulo
HAVING SUM(i.valor_pago) > 500.00
ORDER BY faturamento_total DESC;`,
  },
  {
    code: 'Q04',
    title: 'Grade completa de palestras (5 tabelas)',
    resources: 'Múltiplos INNER JOIN',
    sql: `SELECT e.titulo AS evento, t.nome AS trilha, s.titulo AS sessao,
       s.sala, s.data_hora_inicio, p.nome AS palestrante, sp.papel
FROM evento e
INNER JOIN trilha t              ON t.id_evento       = e.id_evento
INNER JOIN sessao s              ON s.id_trilha       = t.id_trilha
INNER JOIN sessao_palestrante sp ON sp.id_sessao      = s.id_sessao
INNER JOIN participante p        ON p.id_participante = sp.id_participante
ORDER BY e.data_inicio, s.data_hora_inicio, sp.papel;`,
  },
  {
    code: 'Q05',
    title: 'Todas as sessões (total de check-ins e média)',
    resources: 'LEFT JOIN, COUNT, AVG, GROUP BY',
    sql: `SELECT s.id_sessao, s.titulo AS sessao, s.sala,
       COUNT(c.id_checkin) AS total_checkins,
       ROUND(AVG(c.nota_avaliacao), 2) AS media_avaliacao
FROM sessao s
LEFT JOIN checkin c ON c.id_sessao = s.id_sessao
GROUP BY s.id_sessao, s.titulo, s.sala
ORDER BY total_checkins DESC, s.titulo ASC;`,
  },
  {
    code: 'Q06',
    title: 'Participantes sem nenhuma inscrição (Anti-Join)',
    resources: 'LEFT JOIN + IS NULL',
    sql: `SELECT p.id_participante, p.nome, p.email, p.perfil
FROM participante p
LEFT JOIN inscricao i ON i.id_participante = p.id_participante
WHERE i.id_inscricao IS NULL
ORDER BY p.nome ASC;`,
  },
  {
    code: 'Q07',
    title: 'Participantes e seus mentores (SELF JOIN)',
    resources: 'SELF JOIN (LEFT JOIN), COALESCE',
    sql: `SELECT p.id_participante, p.nome AS participante,
       COALESCE(m.nome, 'Sem mentor atribuído') AS mentor
FROM participante p
LEFT JOIN participante m ON m.id_participante = p.id_mentor
ORDER BY p.nome ASC;`,
  },
  {
    code: 'Q08',
    title: 'Sessões com capacidade acima da média geral',
    resources: 'Subconsulta Escalar no WHERE',
    sql: `SELECT id_sessao, titulo, sala, capacidade_maxima
FROM sessao
WHERE capacidade_maxima > (SELECT AVG(capacidade_maxima) FROM sessao)
ORDER BY capacidade_maxima DESC;`,
  },
  {
    code: 'Q09',
    title: 'Inscritos PAGO no Evento 1 sem check-in',
    resources: 'Subconsulta Correlacionada (NOT EXISTS)',
    sql: `SELECT p.id_participante, p.nome, p.email, i.id_inscricao
FROM participante p
INNER JOIN inscricao i ON i.id_participante = p.id_participante
WHERE i.id_evento = 1 AND i.status_pagamento = 'PAGO'
  AND NOT EXISTS (
    SELECT 1 FROM checkin c
    INNER JOIN sessao s ON s.id_sessao = c.id_sessao
    INNER JOIN trilha t ON t.id_trilha = s.id_trilha
    WHERE c.id_inscricao = i.id_inscricao AND t.id_evento = i.id_evento
  )
ORDER BY p.nome ASC;`,
  },
  {
    code: 'Q10',
    title: 'Ranking de engajamento por participante (CTE)',
    resources: 'CTE (WITH), LEFT JOIN, Expressão Calculada',
    sql: `WITH eventos_ativos AS (
  SELECT id_participante, COUNT(*) AS qtd FROM inscricao
  WHERE status_pagamento <> 'CANCELADO' GROUP BY id_participante
), sessoes_assistidas AS (
  SELECT i.id_participante, COUNT(c.id_checkin) AS qtd FROM inscricao i
  INNER JOIN checkin c ON c.id_inscricao = i.id_inscricao GROUP BY i.id_participante
), sessoes_ministradas AS (
  SELECT id_participante, COUNT(*) AS qtd FROM sessao_palestrante GROUP BY id_participante
)
SELECT p.id_participante, p.nome,
       COALESCE(ea.qtd, 0) AS eventos_ativos,
       COALESCE(sa.qtd, 0) AS sessoes_assistidas,
       COALESCE(sm.qtd, 0) AS sessoes_ministradas,
       (COALESCE(ea.qtd,0)*10 + COALESCE(sa.qtd,0)*5 + COALESCE(sm.qtd,0)*20) AS pontuacao_total
FROM participante p
LEFT JOIN eventos_ativos ea ON ea.id_participante = p.id_participante
LEFT JOIN sessoes_assistidas sa ON sa.id_participante = p.id_participante
LEFT JOIN sessoes_ministradas sm ON sm.id_participante = p.id_participante
ORDER BY pontuacao_total DESC, p.nome ASC;`,
  },
];

// ============================================================================
// UTILITÁRIOS DE FORMATAÇÃO E BADGES
// ============================================================================
const fmtCurrency = (v) =>
  Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const fmtDateTime = (dt) => {
  if (!dt) return '-';
  const d = new Date(dt);
  if (isNaN(d.getTime())) return dt;
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const fmtCPF = (cpf) => {
  const clean = String(cpf || '').replace(/\D/g, '');
  if (clean.length !== 11) return cpf;
  return clean.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};

const Badge = ({ children, variant = 'default' }) => {
  const styles = {
    default: 'bg-slate-100 text-slate-700',
    success: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-rose-100 text-rose-700',
    info: 'bg-blue-100 text-blue-700',
    purple: 'bg-purple-100 text-purple-700',
    dark: 'bg-slate-800 text-white',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${
        styles[variant] || styles.default
      }`}
    >
      {children}
    </span>
  );
};

const statusVariant = (s) => {
  switch (s) {
    case 'PAGO':
    case 'ABERTO':
    case 'VIP':
      return 'success';
    case 'PENDENTE':
    case 'PLANEJADO':
    case 'MODERADOR':
      return 'warning';
    case 'CANCELADO':
      return 'danger';
    case 'ENCERRADO':
    case 'ISENTO':
    case 'PALESTRANTE':
      return 'info';
    case 'ESTUDANTE':
    case 'PAINELISTA':
      return 'purple';
    default:
      return 'default';
  }
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState(null);

  // Dados em tempo real do Firestore
  const [participantes, setParticipantes] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [trilhas, setTrilhas] = useState([]);
  const [sessoes, setSessoes] = useState([]);
  const [alocacoes, setAlocacoes] = useState([]);
  const [inscricoes, setInscricoes] = useState([]);
  const [checkins, setCheckins] = useState([]);

  // Modal de confirmação customizado (sem window.confirm/alert)
  const [confirmModal, setConfirmModal] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // 1. Autenticação Firebase (Rule 3)
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Erro na autenticação:', err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, setUser);
    return () => unsub();
  }, []);

  // Seed helper (popula ou restaura exatamente os dados originais)
  const runSeed = async (forceReset = false) => {
    setSeeding(true);
    try {
      const collections = Object.keys(SEED_DATA);
      if (forceReset) {
        for (const colName of collections) {
          const snap = await getDocs(publicCol(colName));
          for (const d of snap.docs) {
            await deleteDoc(publicDoc(colName, d.id));
          }
        }
      }
      for (const colName of collections) {
        for (const item of SEED_DATA[colName]) {
          await setDoc(publicDoc(colName, item.id), item);
        }
      }
      showToast(
        forceReset
          ? 'Dados iniciais restaurados com sucesso!'
          : 'Banco de dados pré-populado com os dados do projeto!'
      );
    } catch (err) {
      console.error('Erro ao executar seed:', err);
      showToast('Erro ao popular o banco de dados: ' + err.message, 'error');
    } finally {
      setSeeding(false);
    }
  };

  // 2. Listeners em tempo real + Auto-seed na primeira execução
  useEffect(() => {
    if (!user) return;

    let initialized = false;
    const unsubs = [];

    const checkAndSeed = async () => {
      if (initialized) return;
      initialized = true;
      try {
        const snap = await getDocs(publicCol('participantes'));
        if (snap.empty) {
          await runSeed(false);
        }
      } catch (err) {
        console.error('Erro verificando seed inicial:', err);
      } finally {
        setLoading(false);
      }
    };
    checkAndSeed();

    const bind = (name, setter) => {
      const unsub = onSnapshot(
        publicCol(name),
        (snapshot) => {
          const rows = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
          setter(rows);
        },
        (error) => {
          console.error(`Erro ao carregar ${name}:`, error);
        }
      );
      unsubs.push(unsub);
    };

    bind('participantes', setParticipantes);
    bind('eventos', setEventos);
    bind('trilhas', setTrilhas);
    bind('sessoes', setSessoes);
    bind('alocacoes', setAlocacoes);
    bind('inscricoes', setInscricoes);
    bind('checkins', setCheckins);

    return () => unsubs.forEach((u) => u());
  }, [user]);

  // Mapas auxiliares rápidos
  const partMap = useMemo(
    () => Object.fromEntries(participantes.map((p) => [p.id, p])),
    [participantes]
  );
  const evMap = useMemo(
    () => Object.fromEntries(eventos.map((e) => [e.id, e])),
    [eventos]
  );
  const trilhaMap = useMemo(
    () => Object.fromEntries(trilhas.map((t) => [t.id, t])),
    [trilhas]
  );
  const sessaoMap = useMemo(
    () => Object.fromEntries(sessoes.map((s) => [s.id, s])),
    [sessoes]
  );
  const inscMap = useMemo(
    () => Object.fromEntries(inscricoes.map((i) => [i.id, i])),
    [inscricoes]
  );

  // Navegação
  const navItems = [
    { id: 'dashboard', label: 'Dashboard Geral', icon: LayoutDashboard },
    { id: 'participantes', label: 'Participantes (RN01)', icon: Users },
    { id: 'eventos', label: 'Eventos & Trilhas (RN02)', icon: CalendarDays },
    { id: 'sessoes', label: 'Sessões & Palestrantes', icon: Presentation },
    { id: 'inscricoes', label: 'Inscrições (RN05)', icon: Ticket },
    { id: 'checkins', label: 'Check-ins (RN06)', icon: CheckCircle2 },
    { id: 'relatorios', label: 'Relatórios SQL (Q01-Q10)', icon: Database },
    { id: 'config', label: 'Configurações', icon: Settings },
  ];

  // Função utilitária de próximo ID numérico para manter compatibilidade visual com Q01-Q10
  const nextNumericId = (arr) => {
    const nums = arr.map((x) => parseInt(x.id, 10)).filter((n) => !isNaN(n));
    return String(nums.length ? Math.max(...nums) + 1 : 1);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800 font-sans">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Escura (slate-900) */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-100 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-lg">
            TE
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight text-white">TechEvents</h1>
            <p className="text-xs text-slate-400">Gestão de Eventos</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Banco em tempo real ativo</span>
          </div>
          <p className="mt-1 truncate opacity-75">
            {participantes.length} part. • {eventos.length} ev. • {checkins.length} check-ins
          </p>
        </div>
      </aside>

      {/* Área Principal Clara */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-semibold text-slate-800 truncate">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {seeding && (
              <span className="text-xs text-indigo-600 flex items-center gap-1.5 font-medium">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Sincronizando dados...
              </span>
            )}
            <Badge variant="info">PT-BR • 3FN</Badge>
          </div>
        </header>

        {/* Conteúdo */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3 text-slate-500">
              <RefreshCw className="w-8 h-8 animate-spin text-indigo-600" />
              <p className="text-sm font-medium">Carregando banco de dados TechEvents...</p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  participantes={participantes}
                  eventos={eventos}
                  sessoes={sessoes}
                  inscricoes={inscricoes}
                  checkins={checkins}
                  trilhaMap={trilhaMap}
                  evMap={evMap}
                />
              )}
              {activeTab === 'participantes' && (
                <ParticipantesView
                  participantes={participantes}
                  partMap={partMap}
                  inscricoes={inscricoes}
                  alocacoes={alocacoes}
                  nextNumericId={nextNumericId}
                  showToast={showToast}
                  setConfirmModal={setConfirmModal}
                />
              )}
              {activeTab === 'eventos' && (
                <EventosTrilhasView
                  eventos={eventos}
                  trilhas={trilhas}
                  sessoes={sessoes}
                  inscricoes={inscricoes}
                  evMap={evMap}
                  nextNumericId={nextNumericId}
                  showToast={showToast}
                  setConfirmModal={setConfirmModal}
                />
              )}
              {activeTab === 'sessoes' && (
                <SessoesAlocacoesView
                  sessoes={sessoes}
                  trilhas={trilhas}
                  eventos={eventos}
                  participantes={participantes}
                  alocacoes={alocacoes}
                  checkins={checkins}
                  trilhaMap={trilhaMap}
                  evMap={evMap}
                  partMap={partMap}
                  nextNumericId={nextNumericId}
                  showToast={showToast}
                  setConfirmModal={setConfirmModal}
                />
              )}
              {activeTab === 'inscricoes' && (
                <InscricoesView
                  inscricoes={inscricoes}
                  participantes={participantes}
                  eventos={eventos}
                  partMap={partMap}
                  evMap={evMap}
                  nextNumericId={nextNumericId}
                  showToast={showToast}
                  setConfirmModal={setConfirmModal}
                />
              )}
              {activeTab === 'checkins' && (
                <CheckinsView
                  checkins={checkins}
                  inscricoes={inscricoes}
                  sessoes={sessoes}
                  partMap={partMap}
                  evMap={evMap}
                  trilhaMap={trilhaMap}
                  sessaoMap={sessaoMap}
                  inscMap={inscMap}
                  nextNumericId={nextNumericId}
                  showToast={showToast}
                  setConfirmModal={setConfirmModal}
                />
              )}
              {activeTab === 'relatorios' && (
                <RelatoriosSQLView
                  participantes={participantes}
                  eventos={eventos}
                  trilhas={trilhas}
                  sessoes={sessoes}
                  alocacoes={alocacoes}
                  inscricoes={inscricoes}
                  checkins={checkins}
                  partMap={partMap}
                  evMap={evMap}
                  trilhaMap={trilhaMap}
                  sessaoMap={sessaoMap}
                  inscMap={inscMap}
                />
              )}
              {activeTab === 'config' && (
                <ConfigView
                  seeding={seeding}
                  stats={{
                    participantes: participantes.length,
                    eventos: eventos.length,
                    trilhas: trilhas.length,
                    sessoes: sessoes.length,
                    alocacoes: alocacoes.length,
                    inscricoes: inscricoes.length,
                    checkins: checkins.length,
                  }}
                  onResetSeed={() =>
                    setConfirmModal({
                      title: 'Restaurar Dados Iniciais (Seed)',
                      message:
                        'Tem certeza? Todos os registros atuais serão substituídos exatamente pelos dados originais de teste do projeto (12 participantes, 4 eventos, 6 trilhas, 10 sessões, 13 alocações, 15 inscrições e 16 check-ins).',
                      confirmLabel: 'Sim, restaurar agora',
                      danger: true,
                      onConfirm: () => runSeed(true),
                    })
                  }
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl text-sm font-medium border animate-bounce ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white border-rose-700'
              : 'bg-emerald-600 text-white border-emerald-700'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <Check className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Modal de Confirmação Customizado */}
      {confirmModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-slate-900">{confirmModal.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{confirmModal.message}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  const fn = confirmModal.onConfirm;
                  setConfirmModal(null);
                  await fn();
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium text-white ${
                  confirmModal.danger
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {confirmModal.confirmLabel || 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 1. DASHBOARD GERAL
// ============================================================================
function DashboardView({
  participantes,
  eventos,
  sessoes,
  inscricoes,
  checkins,
  trilhaMap,
  evMap,
}) {
  const eventosAtivos = eventos.filter((e) => e.status === 'ABERTO' || e.status === 'PLANEJADO').length;
  const faturamentoPago = inscricoes
    .filter((i) => i.status_pagamento === 'PAGO')
    .reduce((acc, i) => acc + Number(i.valor_pago || 0), 0);

  const notas = checkins.filter((c) => c.nota_avaliacao !== null && c.nota_avaliacao !== undefined);
  const mediaAvaliacao = notas.length
    ? (notas.reduce((a, c) => a + Number(c.nota_avaliacao), 0) / notas.length).toFixed(2)
    : '0.00';

  const chartData = eventos.map((e) => {
    const total = inscricoes
      .filter((i) => i.id_evento === e.id && i.status_pagamento === 'PAGO')
      .reduce((a, i) => a + Number(i.valor_pago || 0), 0);
    return {
      nome: e.titulo.length > 18 ? e.titulo.slice(0, 18) + '…' : e.titulo,
      faturamento: total,
    };
  });

  const ocupacaoSessoes = sessoes.map((s) => {
    const qtd = checkins.filter((c) => c.id_sessao === s.id).length;
    const pct = s.capacidade_maxima ? Math.round((qtd / s.capacidade_maxima) * 100) : 0;
    const trilha = trilhaMap[s.id_trilha];
    const evento = trilha ? evMap[trilha.id_evento] : null;
    return { ...s, qtd, pct, eventoNome: evento?.titulo || '-' };
  });

  const kpis = [
    { label: 'Total de Participantes', value: participantes.length, icon: Users, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Eventos Ativos', value: eventosAtivos, icon: CalendarDays, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Faturamento Pago', value: fmtCurrency(faturamentoPago), icon: TrendingUp, color: 'text-blue-600 bg-blue-50' },
    { label: 'Total de Check-ins', value: checkins.length, icon: CheckCircle2, color: 'text-purple-600 bg-purple-50' },
    { label: 'Média de Avaliação', value: `${mediaAvaliacao} / 5`, icon: Star, color: 'text-amber-600 bg-amber-50' },
  ];

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{k.label}</span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${k.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{k.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico de Faturamento */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-1">
            Faturamento Pago por Evento (R$)
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Considerando apenas inscrições com status PAGO
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="nome" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip
                  formatter={(value) => [fmtCurrency(value), 'Faturamento']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="faturamento" fill="#4f46e5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resumo de Ocupação das Sessões */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-base font-semibold text-slate-900 mb-1">
            Ocupação das Sessões
          </h3>
          <p className="text-xs text-slate-500 mb-4">Check-ins vs. capacidade máxima</p>
          <div className="space-y-3 overflow-y-auto max-h-72 pr-1">
            {ocupacaoSessoes.map((s) => (
              <div key={s.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-700 truncate pr-2" title={s.titulo}>
                    {s.titulo}
                  </span>
                  <span className="text-slate-500 shrink-0">
                    {s.qtd}/{s.capacidade_maxima} ({s.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      s.qtd === 0 ? 'bg-slate-300' : 'bg-indigo-600'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(s.qtd > 0 ? 4 : 0, s.pct))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. CRUD PARTICIPANTES (RN01)
// ============================================================================
function ParticipantesView({
  participantes,
  partMap,
  inscricoes,
  alocacoes,
  nextNumericId,
  showToast,
  setConfirmModal,
}) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    nome: '',
    email: '',
    cpf: '',
    perfil: 'COMUM',
    id_mentor: '',
  });
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return [...participantes]
      .sort((a, b) => Number(a.id) - Number(b.id))
      .filter(
        (p) =>
          p.nome?.toLowerCase().includes(q) ||
          p.email?.toLowerCase().includes(q) ||
          p.cpf?.includes(q) ||
          p.perfil?.toLowerCase().includes(q)
      );
  }, [participantes, search]);

  const openNew = () => {
    setEditing('new');
    setForm({ nome: '', email: '', cpf: '', perfil: 'COMUM', id_mentor: '' });
    setError('');
  };

  const openEdit = (p) => {
    setEditing(p.id);
    setForm({
      nome: p.nome,
      email: p.email,
      cpf: p.cpf,
      perfil: p.perfil,
      id_mentor: p.id_mentor || '',
    });
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    const cpfClean = form.cpf.replace(/\D/g, '');
    const emailClean = form.email.trim().toLowerCase();

    if (!form.nome.trim()) return setError('Informe o nome completo.');
    if (!/^[0-9]{11}$/.test(cpfClean))
      return setError('RN01: O CPF deve conter exatamente 11 dígitos numéricos.');
    if (participantes.some((p) => p.email.toLowerCase() === emailClean && p.id !== editing))
      return setError('RN01: Este e-mail já está cadastrado para outro participante.');
    if (participantes.some((p) => p.cpf === cpfClean && p.id !== editing))
      return setError('RN01: Este CPF já está cadastrado para outro participante.');
    if (editing !== 'new' && form.id_mentor === editing)
      return setError('RN01: Um participante não pode mentorar a si mesmo.');

    try {
      const id = editing === 'new' ? nextNumericId(participantes) : editing;
      const payload = {
        id,
        nome: form.nome.trim(),
        email: emailClean,
        cpf: cpfClean,
        perfil: form.perfil,
        id_mentor: form.id_mentor || null,
        data_cadastro:
          editing === 'new'
            ? new Date().toISOString().slice(0, 16)
            : partMap[editing]?.data_cadastro || new Date().toISOString().slice(0, 16),
      };
      await setDoc(publicDoc('participantes', id), payload);
      setEditing(null);
      showToast(
        editing === 'new'
          ? 'Participante cadastrado com sucesso!'
          : 'Participante atualizado com sucesso!'
      );
    } catch (err) {
      setError('Erro ao salvar: ' + err.message);
    }
  };

  const handleDelete = (p) => {
    const hasInsc = inscricoes.some((i) => i.id_participante === p.id);
    const hasAloc = alocacoes.some((a) => a.id_participante === p.id);
    if (hasInsc || hasAloc) {
      showToast(
        'Não é possível excluir: participante possui inscrições ou palestras vinculadas (ON DELETE RESTRICT).',
        'error'
      );
      return;
    }
    setConfirmModal({
      title: 'Excluir Participante',
      message: `Deseja excluir "${p.nome}"? Se ele for mentor de alguém, os mentorados ficarão sem mentor (ON DELETE SET NULL).`,
      confirmLabel: 'Excluir',
      danger: true,
      onConfirm: async () => {
        const mentorados = participantes.filter((x) => x.id_mentor === p.id);
        for (const m of mentorados) {
          await updateDoc(publicDoc('participantes', m.id), { id_mentor: null });
        }
        await deleteDoc(publicDoc('participantes', p.id));
        showToast('Participante excluído com sucesso.');
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome, e-mail, CPF ou perfil..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-sm"
        >
          <Plus className="w-4 h-4" /> Novo Participante
        </button>
      </div>

      {/* Form Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editing === 'new' ? 'Novo Participante' : 'Editar Participante'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Nome completo *</label>
                <input
                  required
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">E-mail (único) *</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">CPF (11 dígitos) *</label>
                <input
                  required
                  maxLength={11}
                  placeholder="Somente números"
                  value={form.cpf}
                  onChange={(e) => setForm({ ...form, cpf: e.target.value.replace(/\D/g, '') })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Perfil *</label>
                <select
                  value={form.perfil}
                  onChange={(e) => setForm({ ...form, perfil: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="ESTUDANTE">ESTUDANTE</option>
                  <option value="COMUM">COMUM</option>
                  <option value="VIP">VIP</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Mentor (opcional — autorrelacionamento)
                </label>
                <select
                  value={form.id_mentor}
                  onChange={(e) => setForm({ ...form, id_mentor: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="">Sem mentor atribuído</option>
                  {participantes
                    .filter((p) => p.id !== editing)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        #{p.id} - {p.nome} ({p.perfil})
                      </option>
                    ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
              >
                Salvar Participante
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabela */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Nome / E-mail</th>
              <th className="px-4 py-3">CPF</th>
              <th className="px-4 py-3">Perfil</th>
              <th className="px-4 py-3">Mentor</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs text-slate-500">#{p.id}</td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{p.nome}</div>
                  <div className="text-xs text-slate-500">{p.email}</div>
                </td>
                <td className="px-4 py-3 font-mono text-xs">{fmtCPF(p.cpf)}</td>
                <td className="px-4 py-3">
                  <Badge variant={statusVariant(p.perfil)}>{p.perfil}</Badge>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {p.id_mentor && partMap[p.id_mentor] ? (
                    <span className="font-medium text-indigo-700">{partMap[p.id_mentor].nome}</span>
                  ) : (
                    <span className="italic text-slate-400">Sem mentor atribuído</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    onClick={() => openEdit(p)}
                    className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-indigo-50"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(p)}
                    className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 ml-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================================
// 3. CRUD EVENTOS & TRILHAS (RN02)
// ============================================================================
function EventosTrilhasView({
  eventos,
  trilhas,
  sessoes,
  inscricoes,
  evMap,
  nextNumericId,
  showToast,
  setConfirmModal,
}) {
  const [evModal, setEvModal] = useState(null);
  const [evForm, setEvForm] = useState({ titulo: '', cidade: '', data_inicio: '', data_fim: '', status: 'PLANEJADO' });
  const [evErr, setEvErr] = useState('');

  const [trModal, setTrModal] = useState(null);
  const [trForm, setTrForm] = useState({ id_evento: '', nome: '', descricao: '' });
  const [trErr, setTrErr] = useState('');

  const saveEvento = async (e) => {
    e.preventDefault();
    setEvErr('');
    if (new Date(evForm.data_fim) < new Date(evForm.data_inicio)) {
      return setEvErr('RN02: A data de fim deve ser maior ou igual à data de início.');
    }
    const id = evModal === 'new' ? nextNumericId(eventos) : evModal;
    await setDoc(publicDoc('eventos', id), { id, ...evForm });
    setEvModal(null);
    showToast('Evento salvo com sucesso!');
  };

  const deleteEvento = (ev) => {
    if (inscricoes.some((i) => i.id_evento === ev.id)) {
      return showToast('Não é possível excluir: evento possui inscrições vinculadas (RESTRICT).', 'error');
    }
    setConfirmModal({
      title: 'Excluir Evento',
      message: `Excluir "${ev.titulo}" e todas as suas trilhas?`,
      confirmLabel: 'Excluir',
      danger: true,
      onConfirm: async () => {
        const ts = trilhas.filter((t) => t.id_evento === ev.id);
        for (const t of ts) await deleteDoc(publicDoc('trilhas', t.id));
        await deleteDoc(publicDoc('eventos', ev.id));
        showToast('Evento excluído.');
      },
    });
  };

  const saveTrilha = async (e) => {
    e.preventDefault();
    setTrErr('');
    const dup = trilhas.some(
      (t) =>
        t.id_evento === trForm.id_evento &&
        t.nome.trim().toLowerCase() === trForm.nome.trim().toLowerCase() &&
        t.id !== trModal
    );
    if (dup) {
      return setTrErr('RN02: Já existe uma trilha com este nome neste evento.');
    }
    const id = trModal === 'new' ? nextNumericId(trilhas) : trModal;
    await setDoc(publicDoc('trilhas', id), { id, ...trForm, nome: trForm.nome.trim() });
    setTrModal(null);
    showToast('Trilha salva com sucesso!');
  };

  const deleteTrilha = (t) => {
    if (sessoes.some((s) => s.id_trilha === t.id)) {
      return showToast('Remova as sessões desta trilha antes de excluí-la.', 'error');
    }
    setConfirmModal({
      title: 'Excluir Trilha',
      message: `Excluir a trilha "${t.nome}"?`,
      confirmLabel: 'Excluir',
      danger: true,
      onConfirm: async () => {
        await deleteDoc(publicDoc('trilhas', t.id));
        showToast('Trilha excluída.');
      },
    });
  };

  return (
    <div className="space-y-8">
      {/* Eventos */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Eventos ({eventos.length})</h3>
          <button
            onClick={() => {
              setEvErr('');
              setEvForm({ titulo: '', cidade: '', data_inicio: '2026-11-01T09:00', data_fim: '2026-11-02T18:00', status: 'PLANEJADO' });
              setEvModal('new');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> Novo Evento
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {eventos.map((ev) => (
            <div key={ev.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-mono text-slate-400">#{ev.id}</span>
                  <h4 className="font-bold text-slate-900">{ev.titulo}</h4>
                  <p className="text-xs text-slate-500">{ev.cidade}</p>
                </div>
                <Badge variant={statusVariant(ev.status)}>{ev.status}</Badge>
              </div>
              <p className="text-xs text-slate-600">
                {fmtDateTime(ev.data_inicio)} até {fmtDateTime(ev.data_fim)}
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {trilhas.filter((t) => t.id_evento === ev.id).length} trilha(s)
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setEvErr('');
                      setEvForm({
                        titulo: ev.titulo,
                        cidade: ev.cidade,
                        data_inicio: ev.data_inicio,
                        data_fim: ev.data_fim,
                        status: ev.status,
                      });
                      setEvModal(ev.id);
                    }}
                    className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-indigo-50"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteEvento(ev)}
                    className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trilhas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" /> Trilhas Temáticas ({trilhas.length})
          </h3>
          <button
            onClick={() => {
              setTrErr('');
              setTrForm({ id_evento: eventos[0]?.id || '', nome: '', descricao: '' });
              setTrModal('new');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white rounded-xl text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> Nova Trilha
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Evento</th>
                <th className="px-4 py-3">Nome da Trilha</th>
                <th className="px-4 py-3">Descrição</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {trilhas.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">#{t.id}</td>
                  <td className="px-4 py-3 font-medium text-indigo-700">{evMap[t.id_evento]?.titulo || '-'}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{t.nome}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 max-w-md">{t.descricao}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => {
                        setTrErr('');
                        setTrForm({ id_evento: t.id_evento, nome: t.nome, descricao: t.descricao || '' });
                        setTrModal(t.id);
                      }}
                      className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-indigo-50"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteTrilha(t)}
                      className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 ml-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Evento */}
      {evModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={saveEvento} className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4">
            <h3 className="text-lg font-bold">{evModal === 'new' ? 'Novo Evento' : 'Editar Evento'}</h3>
            {evErr && <div className="p-3 bg-rose-50 text-rose-700 rounded-xl text-xs">{evErr}</div>}
            <input required placeholder="Título do evento" value={evForm.titulo} onChange={(e) => setEvForm({ ...evForm, titulo: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Cidade" value={evForm.cidade} onChange={(e) => setEvForm({ ...evForm, cidade: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <select value={evForm.status} onChange={(e) => setEvForm({ ...evForm, status: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
                <option value="PLANEJADO">PLANEJADO</option>
                <option value="ABERTO">ABERTO</option>
                <option value="ENCERRADO">ENCERRADO</option>
                <option value="CANCELADO">CANCELADO</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500">Data Início</label>
                <input required type="datetime-local" value={evForm.data_inicio} onChange={(e) => setEvForm({ ...evForm, data_inicio: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="text-xs text-slate-500">Data Fim</label>
                <input required type="datetime-local" value={evForm.data_fim} onChange={(e) => setEvForm({ ...evForm, data_fim: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEvModal(null)} className="px-4 py-2 text-sm text-slate-600">Cancelar</button>
              <button type="submit" className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg">Salvar</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Trilha */}
      {trModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={saveTrilha} className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4">
            <h3 className="text-lg font-bold">{trModal === 'new' ? 'Nova Trilha' : 'Editar Trilha'}</h3>
            {trErr && <div className="p-3 bg-rose-50 text-rose-700 rounded-xl text-xs">{trErr}</div>}
            <select required value={trForm.id_evento} onChange={(e) => setTrForm({ ...trForm, id_evento: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
              <option value="">Selecione o evento</option>
              {eventos.map((ev) => <option key={ev.id} value={ev.id}>{ev.titulo}</option>)}
            </select>
            <input required placeholder="Nome da trilha (único por evento)" value={trForm.nome} onChange={(e) => setTrForm({ ...trForm, nome: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <textarea placeholder="Descrição" value={trForm.descricao} onChange={(e) => setTrForm({ ...trForm, descricao: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" rows={3} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setTrModal(null)} className="px-4 py-2 text-sm text-slate-600">Cancelar</button>
              <button type="submit" className="px-4 py-2 text-sm bg-slate-900 text-white rounded-lg">Salvar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. CRUD SESSÕES & ALOCAÇÃO DE PALESTRANTES (RN03 & RN04)
// ============================================================================
function SessoesAlocacoesView({
  sessoes,
  trilhas,
  participantes,
  alocacoes,
  checkins,
  trilhaMap,
  evMap,
  partMap,
  nextNumericId,
  showToast,
  setConfirmModal,
}) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ id_trilha: '', titulo: '', sala: '', data_hora_inicio: '', duracao_minutos: 60, capacidade_maxima: 100 });
  const [err, setErr] = useState('');

  const [alocModal, setAlocModal] = useState(null);
  const [alocForm, setAlocForm] = useState({ id_participante: '', papel: 'PALESTRANTE' });

  const saveSessao = async (e) => {
    e.preventDefault();
    setErr('');
    if (Number(form.duracao_minutos) <= 0) return setErr('RN03: A duração deve ser maior que 0.');
    if (Number(form.capacidade_maxima) <= 0) return setErr('RN03: A capacidade máxima deve ser maior que 0.');
    const id = modal === 'new' ? nextNumericId(sessoes) : modal;
    await setDoc(publicDoc('sessoes', id), {
      id,
      ...form,
      duracao_minutos: Number(form.duracao_minutos),
      capacidade_maxima: Number(form.capacidade_maxima),
    });
    setModal(null);
    showToast('Sessão salva com sucesso!');
  };

  const deleteSessao = (s) => {
    if (checkins.some((c) => c.id_sessao === s.id)) {
      return showToast('Não é possível excluir: sessão possui check-ins registrados (RESTRICT).', 'error');
    }
    setConfirmModal({
      title: 'Excluir Sessão',
      message: `Excluir "${s.titulo}"?`,
      confirmLabel: 'Excluir',
      danger: true,
      onConfirm: async () => {
        for (const a of alocacoes.filter((x) => x.id_sessao === s.id)) {
          await deleteDoc(publicDoc('alocacoes', a.id));
        }
        await deleteDoc(publicDoc('sessoes', s.id));
        showToast('Sessão excluída.');
      },
    });
  };

  const addAlocacao = async (e) => {
    e.preventDefault();
    const id = `${alocModal}_${alocForm.id_participante}`;
    await setDoc(publicDoc('alocacoes', id), {
      id,
      id_sessao: alocModal,
      id_participante: alocForm.id_participante,
      papel: alocForm.papel,
    });
    setAlocModal(null);
    showToast('Palestrante/participante alocado com sucesso!');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{sessoes.length} sessões cadastradas • {alocacoes.length} alocações N:N</p>
        <button
          onClick={() => {
            setErr('');
            setForm({ id_trilha: trilhas[0]?.id || '', titulo: '', sala: '', data_hora_inicio: '2026-10-10T10:00', duracao_minutos: 60, capacidade_maxima: 100 });
            setModal('new');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Nova Sessão
        </button>
      </div>

      <div className="space-y-3">
        {sessoes.map((s) => {
          const tr = trilhaMap[s.id_trilha];
          const ev = tr ? evMap[tr.id_evento] : null;
          const alocs = alocacoes.filter((a) => a.id_sessao === s.id);
          return (
            <div key={s.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-indigo-600 font-medium">
                    {ev?.titulo} • {tr?.nome}
                  </div>
                  <h4 className="font-bold text-slate-900">#{s.id} — {s.titulo}</h4>
                  <p className="text-xs text-slate-500">
                    Sala: {s.sala} • {fmtDateTime(s.data_hora_inicio)} • {s.duracao_minutos} min • Cap.: {s.capacidade_maxima}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => {
                      setAlocForm({ id_participante: participantes[0]?.id || '', papel: 'PALESTRANTE' });
                      setAlocModal(s.id);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg"
                  >
                    <Mic className="w-3.5 h-3.5" /> Alocar
                  </button>
                  <button onClick={() => { setErr(''); setForm({ id_trilha: s.id_trilha, titulo: s.titulo, sala: s.sala, data_hora_inicio: s.data_hora_inicio, duracao_minutos: s.duracao_minutos, capacidade_maxima: s.capacidade_maxima }); setModal(s.id); }} className="p-1.5 text-slate-500 hover:text-indigo-600"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => deleteSessao(s)} className="p-1.5 text-slate-500 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                {alocs.length === 0 ? (
                  <span className="text-xs italic text-slate-400">Nenhum palestrante alocado</span>
                ) : (
                  alocs.map((a) => (
                    <span key={a.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-xs">
                      <span className="font-medium text-slate-800">{partMap[a.id_participante]?.nome}</span>
                      <Badge variant={statusVariant(a.papel)}>{a.papel}</Badge>
                      <button
                        onClick={async () => {
                          await deleteDoc(publicDoc('alocacoes', a.id));
                          showToast('Alocação removida.');
                        }}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Sessão */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={saveSessao} className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4">
            <h3 className="text-lg font-bold">{modal === 'new' ? 'Nova Sessão' : 'Editar Sessão'}</h3>
            {err && <div className="p-3 bg-rose-50 text-rose-700 rounded-xl text-xs">{err}</div>}
            <select required value={form.id_trilha} onChange={(e) => setForm({ ...form, id_trilha: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
              {trilhas.map((t) => <option key={t.id} value={t.id}>{evMap[t.id_evento]?.titulo} — {t.nome}</option>)}
            </select>
            <input required placeholder="Título da sessão" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Sala" value={form.sala} onChange={(e) => setForm({ ...form, sala: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <input required type="datetime-local" value={form.data_hora_inicio} onChange={(e) => setForm({ ...form, data_hora_inicio: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-slate-500">Duração (min)</label><input required type="number" min={1} value={form.duracao_minutos} onChange={(e) => setForm({ ...form, duracao_minutos: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              <div><label className="text-xs text-slate-500">Capacidade Máx.</label><input required type="number" min={1} value={form.capacidade_maxima} onChange={(e) => setForm({ ...form, capacidade_maxima: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-sm text-slate-600">Cancelar</button>
              <button type="submit" className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg">Salvar</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Alocação */}
      {alocModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={addAlocacao} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold">Alocar Palestrante (RN04)</h3>
            <select required value={alocForm.id_participante} onChange={(e) => setAlocForm({ ...alocForm, id_participante: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
              {participantes.map((p) => <option key={p.id} value={p.id}>#{p.id} - {p.nome}</option>)}
            </select>
            <select value={alocForm.papel} onChange={(e) => setAlocForm({ ...alocForm, papel: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
              <option value="PALESTRANTE">PALESTRANTE</option>
              <option value="MODERADOR">MODERADOR</option>
              <option value="PAINELISTA">PAINELISTA</option>
            </select>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAlocModal(null)} className="px-4 py-2 text-sm text-slate-600">Cancelar</button>
              <button type="submit" className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg">Confirmar Alocação</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. CRUD INSCRIÇÕES (RN05)
// ============================================================================
function InscricoesView({ inscricoes, participantes, eventos, partMap, evMap, nextNumericId, showToast, setConfirmModal }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ id_participante: '', id_evento: '', valor_pago: 0, status_pagamento: 'PENDENTE' });
  const [err, setErr] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setErr('');
    if (Number(form.valor_pago) < 0) return setErr('RN05: O valor pago não pode ser negativo.');

    // Validação crítica RN05: índice único parcial (status <> 'CANCELADO')
    if (form.status_pagamento !== 'CANCELADO') {
      const conflict = inscricoes.some(
        (i) =>
          i.id !== modal &&
          i.id_participante === form.id_participante &&
          i.id_evento === form.id_evento &&
          i.status_pagamento !== 'CANCELADO'
      );
      if (conflict) {
        return setErr(
          'RN05 Violada: Este participante já possui uma inscrição ATIVA (não cancelada) neste evento.'
        );
      }
    }

    const id = modal === 'new' ? nextNumericId(inscricoes) : modal;
    await setDoc(publicDoc('inscricoes', id), {
      id,
      id_participante: form.id_participante,
      id_evento: form.id_evento,
      valor_pago: Number(form.valor_pago),
      status_pagamento: form.status_pagamento,
      data_inscricao:
        modal === 'new' ? new Date().toISOString().slice(0, 16) : inscricoes.find((x) => x.id === modal)?.data_inscricao,
    });
    setModal(null);
    showToast('Inscrição salva com sucesso!');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">Regra RN05 ativa: impede 2 inscrições ativas no mesmo evento.</p>
        <button
          onClick={() => {
            setErr('');
            setForm({ id_participante: participantes[0]?.id || '', id_evento: eventos[0]?.id || '', valor_pago: 150, status_pagamento: 'PENDENTE' });
            setModal('new');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Nova Inscrição
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Participante</th>
              <th className="px-4 py-3">Evento</th>
              <th className="px-4 py-3">Valor Pago</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[...inscricoes].sort((a, b) => Number(a.id) - Number(b.id)).map((i) => (
              <tr key={i.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs text-slate-500">#{i.id}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{partMap[i.id_participante]?.nome || '-'}</td>
                <td className="px-4 py-3 text-slate-700">{evMap[i.id_evento]?.titulo || '-'}</td>
                <td className="px-4 py-3 font-medium">{fmtCurrency(i.valor_pago)}</td>
                <td className="px-4 py-3"><Badge variant={statusVariant(i.status_pagamento)}>{i.status_pagamento}</Badge></td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    onClick={() => {
                      setErr('');
                      setForm({ id_participante: i.id_participante, id_evento: i.id_evento, valor_pago: i.valor_pago, status_pagamento: i.status_pagamento });
                      setModal(i.id);
                    }}
                    className="p-1.5 text-slate-500 hover:text-indigo-600"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      setConfirmModal({
                        title: 'Excluir Inscrição',
                        message: `Excluir inscrição #${i.id}?`,
                        confirmLabel: 'Excluir',
                        danger: true,
                        onConfirm: async () => {
                          await deleteDoc(publicDoc('inscricoes', i.id));
                          showToast('Inscrição excluída.');
                        },
                      })
                    }
                    className="p-1.5 text-slate-500 hover:text-rose-600 ml-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold">{modal === 'new' ? 'Nova Inscrição' : 'Editar Inscrição'}</h3>
            {err && <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" /><span>{err}</span></div>}
            <select required value={form.id_participante} onChange={(e) => setForm({ ...form, id_participante: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
              {participantes.map((p) => <option key={p.id} value={p.id}>#{p.id} - {p.nome}</option>)}
            </select>
            <select required value={form.id_evento} onChange={(e) => setForm({ ...form, id_evento: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
              {eventos.map((ev) => <option key={ev.id} value={ev.id}>#{ev.id} - {ev.titulo}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500">Valor Pago (R$)</label>
                <input required type="number" step="0.01" min={0} value={form.valor_pago} onChange={(e) => setForm({ ...form, valor_pago: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="text-xs text-slate-500">Status</label>
                <select value={form.status_pagamento} onChange={(e) => setForm({ ...form, status_pagamento: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
                  <option value="PENDENTE">PENDENTE</option>
                  <option value="PAGO">PAGO</option>
                  <option value="ISENTO">ISENTO</option>
                  <option value="CANCELADO">CANCELADO</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-sm text-slate-600">Cancelar</button>
              <button type="submit" className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg">Salvar Inscrição</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. CRUD CHECK-INS & AVALIAÇÕES (RN06)
// ============================================================================
function CheckinsView({ checkins, inscricoes, sessoes, partMap, evMap, trilhaMap, sessaoMap, inscMap, nextNumericId, showToast, setConfirmModal }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ id_inscricao: '', id_sessao: '', nota_avaliacao: '' });
  const [err, setErr] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setErr('');
    const dup = checkins.some(
      (c) => c.id !== modal && c.id_inscricao === form.id_inscricao && c.id_sessao === form.id_sessao
    );
    if (dup) {
      return setErr('RN06 Violada: Já existe um check-in registrado para esta inscrição nesta sessão.');
    }
    const nota = form.nota_avaliacao === '' ? null : Number(form.nota_avaliacao);
    if (nota !== null && (nota < 1 || nota > 5 || !Number.isInteger(nota))) {
      return setErr('RN06: A nota deve ser um número inteiro de 1 a 5 (ou vazia).');
    }

    const id = modal === 'new' ? nextNumericId(checkins) : modal;
    await setDoc(publicDoc('checkins', id), {
      id,
      id_inscricao: form.id_inscricao,
      id_sessao: form.id_sessao,
      nota_avaliacao: nota,
      data_hora_entrada:
        modal === 'new' ? new Date().toISOString().slice(0, 16) : checkins.find((x) => x.id === modal)?.data_hora_entrada,
    });
    setModal(null);
    showToast('Check-in registrado com sucesso!');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">Regra RN06 ativa: impede check-in duplicado na mesma sessão.</p>
        <button
          onClick={() => {
            setErr('');
            setForm({ id_inscricao: inscricoes[0]?.id || '', id_sessao: sessoes[0]?.id || '', nota_avaliacao: '' });
            setModal('new');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Registrar Check-in
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Participante</th>
              <th className="px-4 py-3">Sessão</th>
              <th className="px-4 py-3">Entrada</th>
              <th className="px-4 py-3">Avaliação</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[...checkins].sort((a, b) => Number(a.id) - Number(b.id)).map((c) => {
              const insc = inscMap[c.id_inscricao];
              const p = insc ? partMap[insc.id_participante] : null;
              const s = sessaoMap[c.id_sessao];
              return (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">#{c.id}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{p?.nome || '-'}</td>
                  <td className="px-4 py-3 text-slate-700">{s?.titulo || '-'}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{fmtDateTime(c.data_hora_entrada)}</td>
                  <td className="px-4 py-3">
                    {c.nota_avaliacao === null || c.nota_avaliacao === undefined ? (
                      <Badge variant="default">Não avaliado</Badge>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-600 font-semibold text-xs">
                        <Star className="w-3.5 h-3.5 fill-amber-400" /> {c.nota_avaliacao}/5
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => {
                        setErr('');
                        setForm({ id_inscricao: c.id_inscricao, id_sessao: c.id_sessao, nota_avaliacao: c.nota_avaliacao ?? '' });
                        setModal(c.id);
                      }}
                      className="p-1.5 text-slate-500 hover:text-indigo-600"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        setConfirmModal({
                          title: 'Excluir Check-in',
                          message: `Excluir check-in #${c.id}?`,
                          confirmLabel: 'Excluir',
                          danger: true,
                          onConfirm: async () => {
                            await deleteDoc(publicDoc('checkins', c.id));
                            showToast('Check-in removido.');
                          },
                        })
                      }
                      className="p-1.5 text-slate-500 hover:text-rose-600 ml-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold">{modal === 'new' ? 'Registrar Check-in' : 'Editar Check-in'}</h3>
            {err && <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" /><span>{err}</span></div>}
            <select required value={form.id_inscricao} onChange={(e) => setForm({ ...form, id_inscricao: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
              {inscricoes.map((i) => (
                <option key={i.id} value={i.id}>
                  Inscr. #{i.id} — {partMap[i.id_participante]?.nome} ({evMap[i.id_evento]?.titulo})
                </option>
              ))}
            </select>
            <select required value={form.id_sessao} onChange={(e) => setForm({ ...form, id_sessao: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
              {sessoes.map((s) => (
                <option key={s.id} value={s.id}>
                  #{s.id} — {s.titulo}
                </option>
              ))}
            </select>
            <div>
              <label className="text-xs text-slate-500">Nota de Avaliação (1 a 5, ou vazio para NULL)</label>
              <select value={form.nota_avaliacao} onChange={(e) => setForm({ ...form, nota_avaliacao: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
                <option value="">Não avaliado (NULL)</option>
                <option value="1">1 - Muito ruim</option>
                <option value="2">2 - Ruim</option>
                <option value="3">3 - Regular</option>
                <option value="4">4 - Bom</option>
                <option value="5">5 - Excelente</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-sm text-slate-600">Cancelar</button>
              <button type="submit" className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg">Salvar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. RELATÓRIOS SQL INTERATIVOS (Q01 a Q10)
// ============================================================================
function RelatoriosSQLView({
  participantes,
  eventos,
  trilhas,
  sessoes,
  alocacoes,
  inscricoes,
  checkins,
  partMap,
  evMap,
  trilhaMap,
  sessaoMap,
  inscMap,
}) {
  const [selected, setSelected] = useState('Q01');
  const [showSQL, setShowSQL] = useState(true);

  const results = useMemo(() => {
    switch (selected) {
      case 'Q01':
        return {
          cols: ['ID', 'Nome', 'E-mail', 'Perfil'],
          rows: participantes
            .filter(
              (p) =>
                (p.perfil === 'ESTUDANTE' || p.perfil === 'VIP') &&
                p.email.toLowerCase().endsWith('@email.com')
            )
            .sort((a, b) => a.nome.localeCompare(b.nome))
            .map((p) => [p.id, p.nome, p.email, p.perfil]),
        };

      case 'Q02':
        return {
          cols: ['Participante', 'Sessão', 'Data/Hora Entrada', 'Avaliação'],
          rows: [...checkins]
            .sort((a, b) => String(a.data_hora_entrada).localeCompare(String(b.data_hora_entrada)))
            .map((c) => {
              const insc = inscMap[c.id_inscricao];
              const p = insc ? partMap[insc.id_participante] : null;
              const s = sessaoMap[c.id_sessao];
              return [
                p?.nome || '-',
                s?.titulo || '-',
                fmtDateTime(c.data_hora_entrada),
                c.nota_avaliacao === null || c.nota_avaliacao === undefined
                  ? 'Não avaliado'
                  : String(c.nota_avaliacao),
              ];
            }),
        };

      case 'Q03':
        return {
          cols: ['ID Evento', 'Evento', 'Inscrições Pagas', 'Faturamento Total', 'Ticket Médio'],
          rows: eventos
            .map((e) => {
              const pagas = inscricoes.filter(
                (i) => i.id_evento === e.id && i.status_pagamento === 'PAGO'
              );
              const sum = pagas.reduce((a, i) => a + Number(i.valor_pago || 0), 0);
              return { id: e.id, titulo: e.titulo, qtd: pagas.length, sum, avg: pagas.length ? sum / pagas.length : 0 };
            })
            .filter((x) => x.sum > 500)
            .sort((a, b) => b.sum - a.sum)
            .map((x) => [x.id, x.titulo, x.qtd, fmtCurrency(x.sum), fmtCurrency(x.avg)]),
        };

      case 'Q04':
        return {
          cols: ['Evento', 'Trilha', 'Sessão', 'Sala', 'Data/Hora', 'Palestrante', 'Papel'],
          rows: alocacoes
            .map((a) => {
              const s = sessaoMap[a.id_sessao];
              const t = s ? trilhaMap[s.id_trilha] : null;
              const e = t ? evMap[t.id_evento] : null;
              const p = partMap[a.id_participante];
              return [
                e?.titulo || '-',
                t?.nome || '-',
                s?.titulo || '-',
                s?.sala || '-',
                fmtDateTime(s?.data_hora_inicio),
                p?.nome || '-',
                a.papel,
              ];
            }),
        };

      case 'Q05':
        return {
          cols: ['ID', 'Sessão', 'Sala', 'Total Check-ins', 'Média Avaliação'],
          rows: sessoes
            .map((s) => {
              const cs = checkins.filter((c) => c.id_sessao === s.id);
              const aval = cs.filter((c) => c.nota_avaliacao !== null && c.nota_avaliacao !== undefined);
              const avg = aval.length
                ? (aval.reduce((a, c) => a + Number(c.nota_avaliacao), 0) / aval.length).toFixed(2)
                : 'NULL';
              return { id: s.id, titulo: s.titulo, sala: s.sala, total: cs.length, avg };
            })
            .sort((a, b) => b.total - a.total || a.titulo.localeCompare(b.titulo))
            .map((x) => [x.id, x.titulo, x.sala, x.total, x.avg]),
        };

      case 'Q06':
        return {
          cols: ['ID', 'Nome', 'E-mail', 'Perfil'],
          rows: participantes
            .filter((p) => !inscricoes.some((i) => i.id_participante === p.id))
            .sort((a, b) => a.nome.localeCompare(b.nome))
            .map((p) => [p.id, p.nome, p.email, p.perfil]),
        };

      case 'Q07':
        return {
          cols: ['ID', 'Participante', 'Mentor'],
          rows: [...participantes]
            .sort((a, b) => a.nome.localeCompare(b.nome))
            .map((p) => [
              p.id,
              p.nome,
              p.id_mentor && partMap[p.id_mentor] ? partMap[p.id_mentor].nome : 'Sem mentor atribuído',
            ]),
        };

      case 'Q08': {
        const avgCap = sessoes.length
          ? sessoes.reduce((a, s) => a + Number(s.capacidade_maxima || 0), 0) / sessoes.length
          : 0;
        return {
          cols: ['ID', 'Sessão', 'Sala', `Capacidade (Média: ${avgCap.toFixed(1)})`],
          rows: sessoes
            .filter((s) => Number(s.capacidade_maxima) > avgCap)
            .sort((a, b) => Number(b.capacidade_maxima) - Number(a.capacidade_maxima))
            .map((s) => [s.id, s.titulo, s.sala, s.capacidade_maxima]),
        };
      }

      case 'Q09':
        return {
          cols: ['ID Part.', 'Nome', 'E-mail', 'ID Inscrição'],
          rows: inscricoes
            .filter((i) => i.id_evento === '1' && i.status_pagamento === 'PAGO')
            .filter((i) => {
              const fezCheckin = checkins.some((c) => {
                if (c.id_inscricao !== i.id) return false;
                const s = sessaoMap[c.id_sessao];
                const t = s ? trilhaMap[s.id_trilha] : null;
                return t?.id_evento === '1';
              });
              return !fezCheckin;
            })
            .map((i) => {
              const p = partMap[i.id_participante];
              return [p?.id, p?.nome, p?.email, i.id];
            }),
        };

      case 'Q10':
      default:
        return {
          cols: ['ID', 'Participante', 'Ev. Ativos (×10)', 'Assistidas (×5)', 'Palestradas (×20)', 'Pontuação Total'],
          rows: participantes
            .map((p) => {
              const ea = inscricoes.filter(
                (i) => i.id_participante === p.id && i.status_pagamento !== 'CANCELADO'
              ).length;
              const myInscIds = new Set(
                inscricoes.filter((i) => i.id_participante === p.id).map((i) => i.id)
              );
              const sa = checkins.filter((c) => myInscIds.has(c.id_inscricao)).length;
              const sm = alocacoes.filter((a) => a.id_participante === p.id).length;
              const pts = ea * 10 + sa * 5 + sm * 20;
              return { id: p.id, nome: p.nome, ea, sa, sm, pts };
            })
            .sort((a, b) => b.pts - a.pts || a.nome.localeCompare(b.nome))
            .map((x) => [x.id, x.nome, x.ea, x.sa, x.sm, x.pts]),
        };
    }
  }, [selected, participantes, eventos, trilhas, sessoes, alocacoes, inscricoes, checkins, partMap, evMap, trilhaMap, sessaoMap, inscMap]);

  const meta = SQL_QUERIES_META.find((q) => q.code === selected);

  return (
    <div className="space-y-6">
      {/* Seletor de Consultas */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {SQL_QUERIES_META.map((q) => (
          <button
            key={q.code}
            onClick={() => setSelected(q.code)}
            className={`px-3 py-2.5 rounded-xl text-left border transition-all ${
              selected === q.code
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
            }`}
          >
            <div className="text-xs font-bold">{q.code}</div>
            <div className={`text-[11px] truncate ${selected === q.code ? 'text-indigo-100' : 'text-slate-500'}`}>
              {q.title}
            </div>
          </button>
        ))}
      </div>

      {/* Bloco Expansível SQL */}
      <div className="bg-slate-900 text-slate-100 rounded-2xl overflow-hidden shadow-sm">
        <button
          onClick={() => setShowSQL(!showSQL)}
          className="w-full px-5 py-3 flex items-center justify-between text-sm font-medium hover:bg-slate-800"
        >
          <span className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-indigo-400" />
            {meta.code}: {meta.title}
            <span className="text-xs text-slate-400 font-normal hidden sm:inline">
              ({meta.resources})
            </span>
          </span>
          {showSQL ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showSQL && (
          <pre className="px-5 pb-4 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
            {meta.sql}
          </pre>
        )}
      </div>

      {/* Tabela de Resultados */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-indigo-600" />
            Resultado em tempo real ({results.rows.length} registro(s))
          </span>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
            <tr>
              {results.cols.map((c) => (
                <th key={c} className="px-4 py-3 whitespace-nowrap">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {results.rows.length === 0 ? (
              <tr>
                <td colSpan={results.cols.length} className="px-4 py-8 text-center text-slate-400 italic">
                  Nenhum registro retornado para esta consulta.
                </td>
              </tr>
            ) : (
              results.rows.map((r, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  {r.map((cell, j) => (
                    <td key={j} className="px-4 py-3 whitespace-nowrap">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================================
// 8. CONFIGURAÇÕES & RESET SEED
// ============================================================================
function ConfigView({ stats, seeding, onResetSeed }) {
  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900">Status do Banco de Dados</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {Object.entries(stats).map(([k, v]) => (
            <div key={k} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="text-xl font-bold text-indigo-600">{v}</div>
              <div className="text-xs text-slate-500 capitalize">{k}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-rose-200 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Restaurar Dados Iniciais (Seed)</h3>
          <p className="text-sm text-slate-600 mt-1">
            Esta ação apaga as alterações atuais e repopula o banco com exatamente os dados originais
            do projeto (`02_dml_carga_dados.sql`): 12 participantes, 4 eventos, 6 trilhas, 10 sessões,
            13 alocações, 15 inscrições e 16 check-ins.
          </p>
        </div>
        <button
          disabled={seeding}
          onClick={onResetSeed}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${seeding ? 'animate-spin' : ''}`} />
          Restaurar Dados Iniciais (Seed)
        </button>
      </div>
    </div>
  );
}