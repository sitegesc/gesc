// Tipos e utilitários das oficinas do Projeto IDEIA.
//
// Os dados (oficinas de cada semestre) ficam no Supabase e são lidos em
// src/lib/data/publico.ts; aqui só ficam o formato e os rótulos.

export type Oficina = {
  id: string;
  /** Nome completo, usado em títulos e no calendário. */
  title: string;
  /** Nome curto, usado nas "pílulas" do calendário e na agenda semanal. */
  short: string;
  /** Dias possíveis (0 = domingo … 6 = sábado, padrão de Date.getDay()). */
  weekdays: number[];
  /** Horário proposto, no formato "HH:MM". */
  time: string;
  /** Duração de cada encontro, em minutos. */
  durationMin: number;
  /** Quantidade proposta de encontros. */
  sessions: number;
  /** Descrição em parágrafos. */
  description: string[];
  /** Cor fixa da oficina (escura o bastante para texto branco). */
  color: string;
  /**
   * Oficinas com turmas diferentes conforme a idade do aluno:
   * até 9 anos → Turma 1, 10 anos ou mais → Turma 2.
   */
  /** Sala da oficina; se ausente, usa a sala padrão do semestre. */
  sala?: string;
  /** Data do primeiro encontro (YYYY-MM-DD); se ausente, usa o início do semestre. */
  startDate?: string;
  ageBased?: {
    /** Valor base enviado na inscrição (recebe " - Turma 1/2"). */
    baseValue: string;
    /** Descrição por faixa etária, quando o conteúdo muda entre turmas. */
    descriptionByAge?: { upTo9: string[]; from10: string[] };
  };
};

export const WEEKDAY_LABELS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
] as const;

export const WEEKDAY_PLURAL = [
  "Domingos",
  "Segundas",
  "Terças",
  "Quartas",
  "Quintas",
  "Sextas",
  "Sábados",
] as const;

export const WEEKDAY_SHORT = [
  "Dom",
  "Seg",
  "Ter",
  "Qua",
  "Qui",
  "Sex",
  "Sáb",
] as const;

/** Dias possíveis da oficina como rótulos completos ("Segunda-feira"). */
export function diasPossiveis(oficina: Oficina): string[] {
  return [...oficina.weekdays]
    .sort((a, b) => a - b)
    .map((day) => WEEKDAY_LABELS[day]);
}

/** "2 horas", "1h30", "1 hora" — a partir da duração em minutos. */
export function duracaoLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (rest === 0) {
    return hours === 1 ? "1 hora" : `${hours} horas`;
  }

  return `${hours}h${String(rest).padStart(2, "0")}`;
}

/** "6 encontros" / "1 encontro". */
export function encontrosLabel(sessions: number): string {
  return sessions === 1 ? "1 encontro" : `${sessions} encontros`;
}

/** Primeiro ano com oficinas no site (o banco também impõe isso). */
export const ANO_INICIAL = 2027;

export type Semestre = {
  /** "2027-1" */
  id: string;
  ano: number;
  /** 1 ou 2 */
  numero: 1 | 2;
  /** "2027/1" */
  rotulo: string;
  /** Início das oficinas (YYYY-MM-DD). */
  dataInicio: string;
  /** Sala padrão das oficinas do semestre. */
  sala: string;
  inscricoesAbertas: boolean;
  propostasAbertas: boolean;
};

export type SemestreComOficinas = Semestre & { oficinas: Oficina[] };
