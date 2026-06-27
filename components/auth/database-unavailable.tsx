import { Database, RefreshCw, Terminal } from "lucide-react";

export function DatabaseUnavailable() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-6">
      <section className="card w-full max-w-2xl p-7 sm:p-10">
        <div className="flex items-start gap-4">
          <span className="rounded-2xl bg-amber-50 p-3 text-amber-600">
            <Database className="h-7 w-7" />
          </span>
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-amber-600">Datenbank nicht erreichbar</p>
            <h1 className="mt-2 text-2xl font-bold">Die lokale Datenbank konnte nicht geöffnet werden</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              UmzugPro kann die lokale Datenbankdatei nicht öffnen.
              Bitte führen Sie die Datenbankeinrichtung im Projektordner aus.
            </p>
          </div>
        </div>

        <div className="mt-7 rounded-2xl bg-slate-950 p-5 text-sm text-slate-100">
          <p className="mb-3 flex items-center gap-2 font-semibold">
            <Terminal className="h-4 w-4" /> Datenbank lokal erstellen:
          </p>
          <pre className="overflow-x-auto leading-7 text-emerald-300">
            npx.cmd prisma db push{"\n"}npm.cmd run dev
          </pre>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 p-4 text-sm text-slate-600">
          Prüfen Sie außerdem die Einstellung in <code>.env</code>:
          <pre className="mt-2 overflow-x-auto text-xs text-slate-800">DATABASE_URL=&quot;file:./dev.db&quot;</pre>
        </div>

        <a href="/login" className="btn-primary mt-6">
          <RefreshCw className="h-4 w-4" /> Verbindung erneut prüfen
        </a>
      </section>
    </main>
  );
}
