// Envio dos formulários públicos para as rotas /api (lado do cliente).

export type Resultado = { ok: true } | { ok: false; erro: string };

export async function enviarFormulario(
  url: string,
  dados: Record<string, unknown>,
): Promise<Resultado> {
  try {
    const resposta = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });
    if (resposta.ok) return { ok: true };

    const corpo = (await resposta.json().catch(() => null)) as {
      erro?: string;
    } | null;
    return {
      ok: false,
      erro:
        corpo?.erro ??
        "Não foi possível enviar agora. Tente de novo em alguns minutos.",
    };
  } catch {
    return {
      ok: false,
      erro: "Sem conexão com o servidor. Verifique sua internet e tente de novo.",
    };
  }
}
