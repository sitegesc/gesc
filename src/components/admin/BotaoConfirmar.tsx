"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

// Botão de envio que pede confirmação (apagar, remover acesso…).
export function BotaoConfirmar({
  mensagem,
  children,
  className,
}: {
  mensagem: string;
  children: ReactNode;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
      onClick={(e) => {
        if (!window.confirm(mensagem)) e.preventDefault();
      }}
    >
      {pending ? "…" : children}
    </button>
  );
}

// Botão de envio que mostra "Salvando…" enquanto a action roda.
export function BotaoSalvar({
  children,
  className,
  pendente = "Salvando…",
}: {
  children: ReactNode;
  className?: string;
  pendente?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendente : children}
    </button>
  );
}
