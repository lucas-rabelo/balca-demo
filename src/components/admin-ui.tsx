"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { colorOptions, galleryImages } from "@/lib/data";
import { StoreThumb } from "./store-image";

export const inputClass =
  "w-full rounded-2xl bg-white px-4 py-2.5 text-sm text-ink outline-none ring-1 ring-ink/10 transition placeholder:text-ink/35 focus:ring-2 focus:ring-pine-500";
export const labelClass = "block text-xs font-bold uppercase tracking-wide text-ink/50";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <span className="mt-1.5 block">{children}</span>
      {hint && <span className="mt-1 block text-xs text-ink/45">{hint}</span>}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-pine-600" : "bg-ink/20"}`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`}
      />
    </button>
  );
}

export function Modal({
  title,
  onClose,
  children,
  wide,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-end bg-ink/55 backdrop-blur-[2px] sm:place-items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`max-h-[92vh] w-full animate-pop overflow-auto rounded-t-[1.8rem] bg-cream p-5 shadow-soft sm:rounded-[1.8rem] sm:p-6 ${wide ? "max-w-2xl" : "max-w-lg"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="font-display text-lg font-extrabold text-ink">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-lg font-bold text-ink/60 shadow-sm ring-1 ring-ink/10 transition hover:rotate-90"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ColorPicker({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {colorOptions.map((color) => (
        <button
          key={color.hex}
          type="button"
          title={color.name}
          aria-label={`Cor ${color.name}`}
          aria-pressed={value === color.hex}
          onClick={() => onChange(color.hex)}
          className={`h-9 w-9 rounded-full shadow-sm transition hover:scale-110 ${
            value === color.hex ? "ring-2 ring-ink ring-offset-2 ring-offset-cream" : "ring-1 ring-ink/10"
          }`}
          style={{ backgroundColor: color.hex }}
        />
      ))}
    </div>
  );
}

/** Redimensiona o upload para caber no localStorage da demonstração. */
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const max = 900;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("canvas"));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image"));
    };
    img.src = url;
  });
}

export function ImagePicker({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (src: string) => void;
  label: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div className="mt-2 flex items-start gap-3">
        <StoreThumb src={value} alt="Foto selecionada" size={72} className="h-[72px] w-[72px] shrink-0 rounded-2xl object-cover ring-1 ring-ink/10" />
        <div className="min-w-0 flex-1">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {galleryImages.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => onChange(src)}
                aria-label="Usar esta foto"
                aria-pressed={value === src}
                className={`shrink-0 overflow-hidden rounded-xl transition hover:scale-105 ${
                  value === src ? "ring-2 ring-pine-600 ring-offset-1" : "ring-1 ring-ink/10"
                }`}
              >
                <StoreThumb src={src} alt="" size={48} className="h-12 w-12 object-cover" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-ink ring-1 ring-ink/10 transition hover:ring-pine-500"
          >
            Enviar foto do aparelho
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                onChange(await fileToDataUrl(file));
              } catch {
                // mantém a foto atual
              }
              e.target.value = "";
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function MoneyInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  // Texto local: não reformata enquanto a pessoa digita.
  const [text, setText] = useState(value);
  const focused = useRef(false);
  useEffect(() => {
    if (!focused.current) setText(value);
  }, [value]);
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink/40">R$</span>
      <input
        value={text}
        onFocus={() => { focused.current = true; }}
        onBlur={() => {
          focused.current = false;
          setText(value);
        }}
        onChange={(e) => {
          const next = e.target.value.replace(/[^0-9.,]/g, "");
          setText(next);
          onChange(next);
        }}
        inputMode="decimal"
        placeholder={placeholder ?? "0,00"}
        className={`${inputClass} pl-11`}
      />
    </div>
  );
}

export function parseMoney(value: string): number {
  const normalized = value.trim().replace(/\./g, "").replace(",", ".");
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function moneyToInput(value: number): string {
  return value ? value.toFixed(2).replace(".", ",") : "";
}
