const sections = [
  "Introdução",
  "Configurações",
  "Espaços",
  "Convites",
  "Check-in Simples",
  "Sincronização",
  "Auditoria",
  "FAQ"
];

export default function Sidebar({ current, setCurrent }) {
  return (
    <aside className="w-72 bg-acesse-purpleDark h-screen text-white p-6 space-y-4">
      <h2 className="text-xl font-bold mb-4">Seções</h2>

      {sections.map((s, i) => (
        <button
          key={i}
          onClick={() => setCurrent(i)}
          className={`
            block w-full text-left py-2 px-3 rounded-lg font-medium transition
            ${current === i
              ? "bg-acesse-purple text-white"       // botão selecionado (roxo)
              : "bg-white/20 text-white hover:bg-white/30"}  // botão normal (opacidade)
          `}

        >
          {s}
        </button>
      ))}
    </aside>
  );
}
