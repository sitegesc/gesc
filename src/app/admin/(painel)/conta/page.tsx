import { BotaoSalvar } from "@/components/admin/BotaoConfirmar";
import {
  AvisosDaUrl,
  Campo,
  Cartao,
  Entrada,
  Titulo,
  botaoPrimario,
  botaoSecundario,
} from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";

import { sair } from "../../actions";
import { trocarSenha } from "./actions";

export const metadata = { title: "Minha conta" };

export default async function ContaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { user } = await exigirAdmin();
  const busca = await searchParams;

  return (
    <>
      <Titulo>Minha conta</Titulo>
      <AvisosDaUrl busca={busca} />
      <p className="mb-6 text-sm text-zinc-600">Conectado como {user.email}.</p>

      <Cartao titulo="Trocar senha" className="max-w-md">
        <form action={trocarSenha} className="flex flex-col gap-4">
          <Campo rotulo="Senha atual">
            <Entrada name="atual" type="password" autoComplete="current-password" required />
          </Campo>
          <Campo rotulo="Nova senha">
            <Entrada name="senha" type="password" minLength={10} autoComplete="new-password" required />
          </Campo>
          <Campo rotulo="Repita a nova senha">
            <Entrada name="confirmar" type="password" minLength={10} autoComplete="new-password" required />
          </Campo>
          <BotaoSalvar className={botaoPrimario}>Trocar senha</BotaoSalvar>
        </form>
      </Cartao>

      <form action={sair} className="mt-6">
        <button type="submit" className={botaoSecundario}>
          Sair
        </button>
      </form>
    </>
  );
}
