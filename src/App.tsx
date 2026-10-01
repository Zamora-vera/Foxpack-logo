import { useEffect, useState } from "react";
import { DesktopPanel } from "./components/DesktopPanel";
import { DemoNotice } from "./components/DemoNotice";
import {
  detectPlatform,
  readPlatformOverride,
  storeNameFor,
  storeUrlFor,
  type Platform,
} from "./lib/device";

/*
 * Redirección inmediata para móviles reales.
 * Se ejecuta al cargar el módulo, antes del primer pintado: el visitante
 * nunca ve pantalla de carga. Con `?os=` presente solo se simula (no redirige).
 */
const INITIAL_OVERRIDE: Platform | null = readPlatformOverride();
const INITIAL_PLATFORM: Platform = INITIAL_OVERRIDE ?? detectPlatform();

if (typeof window !== "undefined" && INITIAL_OVERRIDE === null && INITIAL_PLATFORM !== "desktop") {
  window.location.replace(storeUrlFor(INITIAL_PLATFORM));
}

export default function App() {
  const [demo, setDemo] = useState<Platform | null>(null);

  const [autoPlatform] = useState<Platform>(() => detectPlatform());
  const [override] = useState<Platform | null>(() => INITIAL_OVERRIDE);
  const platform: Platform = demo ?? override ?? autoPlatform;
  const isSimulation = demo !== null || override !== null;
  const isMobile = platform !== "desktop";

  /* Segundo intento de redirección (por si el navegador bloqueó el primero). */
  useEffect(() => {
    if (!isMobile || isSimulation) return;
    const timer = window.setTimeout(() => {
      window.location.replace(storeUrlFor(platform));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [isMobile, isSimulation, platform]);

  const showSimulation = isSimulation && isMobile;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#08080a]">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[#F97316]/15 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-[-190px] right-[-120px] h-[420px] w-[420px] rounded-full bg-[#8DC63F]/10 blur-[130px]" />

      <div className="relative">
        {showSimulation ? (
          <DemoNotice platform={platform} onReset={() => setDemo(null)} />
        ) : isMobile ? (
          <RedirectFallback platform={platform} />
        ) : (
          <DesktopPanel onDemo={setDemo} autoPlatform={autoPlatform} />
        )}
      </div>
    </div>
  );
}

const RedirectFallback = ({ platform }: { platform: Platform }) => (
  <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
    <p className="text-base font-semibold text-white">Abriendo {storeNameFor(platform)}…</p>
    <p className="mt-2 max-w-xs text-sm text-white/50">
      Si no se abre automáticamente, toca el botón para ir a la tienda.
    </p>
    <a
      href={storeUrlFor(platform)}
      className="mt-6 rounded-xl bg-[#F97316] px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#fb923c]"
    >
      Ir a {storeNameFor(platform)}
    </a>
  </div>
);
