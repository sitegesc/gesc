// Campo-armadilha contra robôs (honeypot): fica fora da tela e fora da
// navegação por teclado/leitor de tela. Gente não preenche; robô de spam
// costuma preencher, e o servidor descarta o envio.

export function Armadilha({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Site
        <input
          type="text"
          name="site"
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}
