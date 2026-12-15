import { BotaoConfirmar, BotaoSalvar } from "@/components/admin/BotaoConfirmar";
import {
  AvisosDaUrl,
  Campo,
  Cartao,
  Celula,
  Entrada,
  Tabela,
  Titulo,
  botaoPerigo,
  botaoPrimario,
  dataHora,
} from "@/components/admin/ui";
import { exigirAdmin } from "@/lib/admin/auth";

import { adicionarAdmin, removerAdmin } from "./actions";

export const metadata = { title: "Administradores" };

export default async function UsuariosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase, user } = await exigirAdmin();
  const busca = await searchParams;
  const { data } = await supabase.from("admins").select("*").order("created_at");
  const admins = data ?? [];

  return (
    <>
      <Titulo>Administradores</Titulo>
      <AvisosDaUrl busca={busca} />

      <Tabela cabecalho={["E-mail", "Desde", ""]} linhas={admins.length} vazio="Nenhum administrador.">
        {admins.map((a) => (
          <tr key={a.user_id}>
            <Celula className="font-semibold">
              {a.email} {a.user_id === user.id && <span className="font-normal text-zinc-500">(você)</span>}
            </Celula>
            <Celula>{dataHora(a.created_at)}</Celula>
            <Celula className="text-right">
              {a.user_id !== user.id && (
                <form action={removerAdmin.bind(null, a.user_id)}>
                  <BotaoConfirmar className={botaoPerigo} mensagem={`Remover o acesso de ${a.email}? A conta de login será apagada.`}>
                    Remover
                  </BotaoConfirmar>
                </form>
              )}
            </Celula>
          </tr>
        ))}
      </Tabela>

      <Cartao titulo="Adicionar administrador" className="mt-8">
        <form action={adicionarAdmin} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Campo rotulo="E-mail">
            <Entrada name="email" type="email" required autoComplete="off" />
          </Campo>
          <Campo rotulo="Senha provisória" dica="Mín. 10 caracteres. Ignorada se a pessoa já tiver conta.">
            <Entrada name="senha" type="text" minLength={10} autoComplete="new-password" />
          </Campo>
          <BotaoSalvar className={botaoPrimario}>Adicionar</BotaoSalvar>
        </form>
      </Cartao>
    </>
  );
}
