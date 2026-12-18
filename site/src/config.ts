// Contato comercial. Defina o número só com dígitos (DDI + DDD + número, ex.: "5511999999999")
// de uma destas formas:
//   1. variável de ambiente no build: PUBLIC_WHATSAPP_NUMERO=5511999999999 npm run build
//   2. ou direto na constante abaixo.
// Vazio = o WhatsApp abre sem destinatário. Não publique o site assim.
const DO_AMBIENTE = (import.meta.env.PUBLIC_WHATSAPP_NUMERO ?? "").replace(/\D/g, "");
export const WHATSAPP_NUMERO: string = DO_AMBIENTE || "";

if (!WHATSAPP_NUMERO && import.meta.env.SSR) {
  console.warn("[site] WHATSAPP_NUMERO vazio: os botões de demonstração abrem o WhatsApp sem destinatário.");
}

export const MSG_DEMO = "Olá! Quero agendar uma demonstração do SteelSpy para a minha construtora.";

export function linkWhatsApp(msg: string = MSG_DEMO): string {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(msg)}`;
}

// Premissas da simulação financeira (seção "Quanto sua construtora pode perder").
// Massa linear nominal do vergalhão CA-50, NBR 7480 (kg/m).
export const MASSA_LINEAR = { "8": 0.395, "10": 0.617, "12.5": 0.963, "16": 1.578 } as const;
export const PRECO_ACO_KG = 7; // R$/kg, referência editável, não é cotação
