import { z } from "zod";

// Validação no servidor dos três formulários públicos. O cliente valida
// também, mas a regra que vale é esta.

const texto = (max: number) => z.string().trim().min(1).max(max);
const opcional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

const telefone = z
  .string()
  .trim()
  .refine((v) => {
    const digitos = v.replace(/\D/g, "");
    return digitos.length >= 10 && digitos.length <= 13;
  }, "Telefone inválido");

const protecao = {
  site: z.string().optional(),
  inicio: z.number().optional(),
};

export const esquemaInscricao = z.object({
  ...protecao,
  semestreId: z.string().regex(/^\d{4}-[12]$/),
  alunoNome: texto(150),
  idade: z.number().int().min(1).max(120),
  responsavelNome: texto(150),
  telefone,
  oficinas: z
    .array(
      z.object({
        id: z.uuid(),
        dias: z.array(z.number().int().min(0).max(6)).min(1).max(7),
      }),
    )
    .min(1)
    .max(30),
});

export const DIAS_PROPOSTA = [
  "segunda",
  "terca",
  "quarta",
  "quinta",
  "sexta",
  "sabado",
] as const;

export const esquemaProposta = z
  .object({
    ...protecao,
    semestreId: z.string().regex(/^\d{4}-[12]$/).nullable().optional(),
    alunoUnicamp: z.boolean(),
    ra: opcional(20),
    nome: texto(150),
    email: z.email().max(200),
    whatsapp: telefone,
    oficinaNome: texto(200),
    descricao: texto(5000),
    dias: z.array(z.enum(DIAS_PROPOSTA)).min(1).max(6),
    horario: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    duracaoHoras: z.number().positive().max(24),
    totalOficinas: z.number().int().min(1).max(200),
  })
  .refine((d) => !d.alunoUnicamp || Boolean(d.ra), {
    message: "Informe o RA",
    path: ["ra"],
  });

export const esquemaContato = z.object({
  ...protecao,
  nome: texto(150),
  email: z.email().max(200),
  instituicao: opcional(200),
  area: opcional(100),
  mensagem: texto(5000),
});
