"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Loader2, RotateCcw, XCircle } from "lucide-react";

export function DecisionForm({ token }: { token: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const hasSignature = useRef(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState(false);

  function getPoint(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function startDrawing(event: React.PointerEvent<HTMLCanvasElement>) {
    drawing.current = true;
    const point = getPoint(event);
    const context = event.currentTarget.getContext("2d");
    context?.beginPath();
    context?.moveTo(point.x, point.y);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function draw(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    const point = getPoint(event);
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    context.lineWidth = 2;
    context.lineCap = "round";
    context.strokeStyle = "#0f172a";
    context.lineTo(point.x, point.y);
    context.stroke();
    hasSignature.current = true;
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    if (canvas) canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    hasSignature.current = false;
  }

  async function decide(event: React.FormEvent<HTMLFormElement>, decision: "accept" | "reject") {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const data = new FormData(event.currentTarget);
    const body = decision === "accept"
      ? {
          decision,
          name: data.get("name"),
          acceptedTerms: data.get("acceptedTerms") === "on",
          signature: hasSignature.current ? canvasRef.current?.toDataURL("image/png") : undefined
        }
      : { decision, rejectionReason: data.get("rejectionReason") };
    const response = await fetch(`/api/public/offers/${token}/decision`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const result = await response.json();
    setMessage(response.ok ? result.message : result.error || "Die Aktion konnte nicht abgeschlossen werden.");
    setCompleted(response.ok);
    setLoading(false);
  }

  if (completed) {
    return <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600"/>
      <h2 className="mt-4 text-xl font-bold">Vielen Dank</h2>
      <p className="mt-2 text-emerald-800">{message}</p>
    </div>;
  }

  return <div className="grid gap-6 lg:grid-cols-2">
    <form onSubmit={event => decide(event, "accept")} className="card p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold"><CheckCircle2 className="text-emerald-600"/>Angebot annehmen</h2>
      <div className="mt-5"><label className="label">Vollständiger Name</label><input className="input" name="name" required/></div>
      <label className="mt-4 flex items-start gap-3 rounded-xl border p-4">
        <input className="mt-1" type="checkbox" name="acceptedTerms" required/>
        <span className="text-sm">Ich akzeptiere das Angebot und die AGB.</span>
      </label>
      <div className="mt-4">
        <div className="flex items-center justify-between">
          <label className="label">Digitale Unterschrift (optional)</label>
          <button type="button" onClick={clearSignature} className="text-xs text-slate-500"><RotateCcw className="mr-1 inline h-3 w-3"/>Löschen</button>
        </div>
        <canvas ref={canvasRef} width={700} height={180} className="h-36 w-full touch-none rounded-xl border bg-white"
          onPointerDown={startDrawing} onPointerMove={draw} onPointerUp={() => { drawing.current = false; }} onPointerCancel={() => { drawing.current = false; }}/>
      </div>
      <button className="btn-primary mt-5 w-full" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin"/>}Verbindlich annehmen</button>
    </form>

    <form onSubmit={event => decide(event, "reject")} className="card h-fit p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold"><XCircle className="text-red-600"/>Angebot ablehnen</h2>
      <div className="mt-5"><label className="label">Ablehnungsgrund (optional)</label><textarea className="input min-h-32" name="rejectionReason" placeholder="Gerne können Sie uns den Grund mitteilen."/></div>
      <button className="btn-secondary mt-5 w-full text-red-700" disabled={loading}>Angebot ablehnen</button>
    </form>
    {message && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700 lg:col-span-2">{message}</p>}
  </div>;
}
