const dashboardCards = [
  {
    label: 'Contacts',
    value: '0',
    tone: 'border-emerald-200 bg-emerald-50 text-emerald-950',
  },
  {
    label: 'Groups',
    value: '0',
    tone: 'border-indigo-200 bg-indigo-50 text-indigo-950',
  },
  {
    label: 'Upcoming events',
    value: '0',
    tone: 'border-amber-200 bg-amber-50 text-amber-950',
  },
];

function App() {
  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950">
      <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">Personal CRM</p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight">Relationship dashboard</h1>
          </div>
          <nav aria-label="Primary navigation" className="flex items-center gap-2 text-sm font-medium">
            <a className="rounded-md bg-zinc-950 px-3 py-2 text-white" href="/">
              Dashboard
            </a>
          </nav>
        </header>

        <div className="grid flex-1 content-center gap-4 py-10 md:grid-cols-3">
          {dashboardCards.map((card) => (
            <div key={card.label} className={`rounded-md border p-6 ${card.tone}`}>
              <p className="text-sm font-medium uppercase tracking-[0.12em]">{card.label}</p>
              <p className="mt-8 text-4xl font-semibold">{card.value}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default App;
