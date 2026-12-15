"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import {
  Feedback,
  Field,
  FieldRow,
  SubmitButton,
  SuccessPanel,
  TextArea,
  TextInput,
  inputClass,
} from "@/components/ui/FormControls";
import { Armadilha } from "@/components/ui/Armadilha";
import { AREAS_INTERESSE } from "@/data/gesc";
import { enviarFormulario } from "@/lib/forms/enviar";

const EMPTY = {
  nome: "",
  email: "",
  instituicao: "",
  area: "",
  mensagem: "",
};

export function ContatoForm() {
  const [values, setValues] = useState(EMPTY);
  const [armadilha, setArmadilha] = useState("");
  const [inicio, setInicio] = useState(() => Date.now());
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof typeof EMPTY>(key: K, value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSending(true);

    const resultado = await enviarFormulario("/api/contato", {
      ...values,
      site: armadilha,
      inicio,
    });
    setSending(false);

    if (resultado.ok) setDone(true);
    else setError(resultado.erro);
  }

  if (done) {
    return (
      <SuccessPanel
        title="Mensagem enviada!"
        resetLabel="Enviar outra mensagem"
        onReset={() => {
          setValues(EMPTY);
          setDone(false);
          setInicio(Date.now());
        }}
      >
        Obrigado pelo contato, {values.nome}. Vamos responder no e-mail{" "}
        {values.email} assim que possível.
      </SuccessPanel>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <Armadilha value={armadilha} onChange={setArmadilha} />
      <p className="mb-5 text-[0.8rem] text-[#666]">
        Campos marcados com <span className="text-brand-red">*</span> são
        obrigatórios.
      </p>

      <FieldRow>
        <Field label="Nome completo" htmlFor="nome" required>
          <TextInput
            id="nome"
            name="nome"
            placeholder="Seu nome"
            required
            value={values.nome}
            onChange={(e) => set("nome", e.target.value)}
          />
        </Field>
        <Field label="E-mail" htmlFor="email" required>
          <TextInput
            id="email"
            name="email"
            type="email"
            placeholder="seu@email.com"
            required
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
          />
        </Field>
      </FieldRow>

      <Field label="Instituição / empresa" htmlFor="instituicao">
        <TextInput
          id="instituicao"
          name="instituicao"
          placeholder="Universidade, empresa ou organização"
          value={values.instituicao}
          onChange={(e) => set("instituicao", e.target.value)}
        />
      </Field>

      <Field label="Área de interesse" htmlFor="area">
        <select
          id="area"
          name="area"
          className={inputClass}
          value={values.area}
          onChange={(e) => set("area", e.target.value)}
        >
          <option value="">Selecione uma opção…</option>
          {AREAS_INTERESSE.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Mensagem" htmlFor="mensagem" required>
        <TextArea
          id="mensagem"
          name="mensagem"
          rows={5}
          placeholder="Descreva seu interesse, projeto ou dúvida com o máximo de detalhes…"
          required
          value={values.mensagem}
          onChange={(e) => set("mensagem", e.target.value)}
        />
      </Field>

      <SubmitButton loading={sending}>Enviar mensagem</SubmitButton>
      {error && <Feedback message={error} type="error" />}
      <p className="text-center text-[0.75rem] text-[#999]">
        Os dados enviados são usados apenas para responder ao seu contato —
        veja a{" "}
        <Link href="/privacidade" className="underline hover:text-brand-red">
          Política de Privacidade
        </Link>
        .
      </p>
    </form>
  );
}
