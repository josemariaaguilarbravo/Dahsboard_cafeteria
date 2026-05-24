import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bot, X, Send, Sparkles, MessageSquare, AlertCircle, RefreshCw } from "lucide-react";
import Markdown from "react-markdown";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface AIChatbotProps {
  contextData: {
    totalVentaFormatted: string;
    beneficioFormatted: string;
    beneficioPercent: number;
    ticketMedioFormatted: string;
    totalTickets: number;
    paymentMethods: Array<{ label: string; percentage: number }>;
    orderTypes: Array<{ label: string; percentage: number }>;
    starProducts: Array<{ producto: string; categoria: string; cantidadVendida: number; beneficioFormatted: string }>;
    dailyTrend: Array<{ dayName: string; totalSales: number }>;
  };
  theme: "light" | "dark";
}

export const AIChatbot: React.FC<AIChatbotProps> = ({ contextData, theme }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "¡Hola! Soy tu asistente analítico de Cafetería Malaka. 🌟\n\n¿En qué puedo ayudarte hoy? Puedo analizar tus ventas de hoy, sugerirte estrategias para tus productos estrella o darte detalles sobre los métodos de pago.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [inputVal, setInputVal] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll down on new messages
  useEffect(() => {
    if (endOfMessagesRef.current) {
      endOfMessagesRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isSending, isOpen]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isSending) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");
    setIsSending(true);
    setChatError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: textToSend,
          history: messages.map((m) => ({
            role: m.role,
            text: m.text
          })),
          contextData
        })
      });

      const responseData = await res.json();

      if (responseData.success) {
        const botMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          role: "model",
          text: responseData.text,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        };
        setMessages((prev) => [...prev, botMsg]);
      } else {
        setChatError(responseData.error || "Ocurrió un error inesperado al consultar la IA.");
      }
    } catch (err: any) {
      console.error("Chat client error:", err);
      setChatError("No se pudo conectar con el servidor de IA. Verifica que el servidor esté activo.");
    } finally {
      setIsSending(false);
    }
  };

  const currentSuggestions = [
    { text: "¿Cuáles son los productos estrella de hoy?", icon: "🥐" },
    { text: "¿Qué método de pago predomina en el local?", icon: "💳" },
    { text: "¿Cuál es el ticket medio y beneficio?", icon: "📊" },
    { text: "Dame ideas para optimizar Cafetería Malaka", icon: "💡" }
  ];

  return (
    <div id="ai-companion-chatbot" className="fixed bottom-6 right-6 z-50 font-sans">
      <AnimatePresence>
        {/* Chatbot expanded layout */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className={`w-[360px] sm:w-[420px] h-[550px] rounded-2xl shadow-2xl border flex flex-col overflow-hidden mb-4 ${
              theme === "dark"
                ? "bg-[#161718] border-neutral-800 text-neutral-100 shadow-black/80"
                : "bg-white border-neutral-200 text-neutral-800 shadow-neutral-300"
            }`}
          >
            {/* Header */}
            <div className={`p-4 border-b flex justify-between items-center ${
              theme === "dark" ? "bg-[#1e2022] border-neutral-800" : "bg-neutral-50 border-neutral-150"
            }`}>
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center text-white shadow-sm shadow-orange-500/20">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">Asistente Virtual Malaka</h3>
                  <div className="flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[10px] font-medium text-neutral-400 font-mono uppercase tracking-wider">
                      Modelo: gemini-3.5-flash
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-400 transition-colors cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Conversation Feed */}
            <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${
              theme === "dark" ? "bg-[#111213]" : "bg-neutral-50/50"
            }`}>
              {/* Messages Render */}
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-sm ${
                      m.role === "user"
                        ? "bg-orange-500 text-white rounded-tr-none font-medium"
                        : theme === "dark"
                        ? "bg-[#1e2022] text-neutral-100 rounded-tl-none border border-neutral-800"
                        : "bg-white text-neutral-800 rounded-tl-none border border-neutral-200"
                    }`}
                  >
                    {m.role === "model" ? (
                      <div className="markdown-body prose prose-sm dark:prose-invert max-w-none text-xs">
                        <Markdown>{m.text}</Markdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{m.text}</p>
                    )}
                    <span
                      className={`block text-[9px] mt-1 text-right font-mono select-none ${
                        m.role === "user" ? "text-orange-200" : "text-neutral-400"
                      }`}
                    >
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {/* Loader response state */}
              {isSending && (
                <div className="flex justify-start">
                  <div className={`rounded-2xl rounded-tl-none px-4 py-3 border flex items-center space-x-1.5 ${
                    theme === "dark" ? "bg-[#1e2022] border-neutral-800" : "bg-white border-neutral-200"
                  }`}>
                    <div className="relative flex items-center space-x-1">
                      <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-2 h-2 bg-orange-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-2 h-2 bg-orange-300 rounded-full animate-bounce" />
                    </div>
                    <span className="text-[10px] text-neutral-400 font-medium">IA analizando datos...</span>
                  </div>
                </div>
              )}

              {/* Error display inside conversation */}
              {chatError && (
                <div className="p-3.5 bg-red-50/80 border border-red-200/80 dark:bg-red-950/20 dark:border-red-900 rounded-xl flex flex-col space-y-2">
                  <div className="flex items-start space-x-2 text-red-700 dark:text-red-400 text-xs text-left">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span className="font-semibold">{chatError}</span>
                  </div>
                  <div className="text-[10px] text-neutral-400 leading-snug">
                    Compruebe que el servidor esté activo y que la variable <code className="bg-neutral-100 dark:bg-neutral-800 px-1 py-0.5 rounded font-mono">GEMINI_API_KEY</code> esté configurada correctamente en el panel de Secrets.
                  </div>
                </div>
              )}

              <div ref={endOfMessagesRef} />
            </div>

            {/* Quick Suggestions tray */}
            {messages.length === 1 && !isSending && (
              <div className={`p-4 border-t flex flex-col space-y-2 ${
                theme === "dark" ? "bg-[#18191a] border-neutral-800" : "bg-white border-neutral-150"
              }`}>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest flex items-center gap-1 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-orange-400" /> Consultas rápidas recomendadas
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {currentSuggestions.map((s) => (
                    <button
                      key={s.text}
                      onClick={() => handleSendMessage(s.text)}
                      className={`text-left text-xs px-3 py-2 rounded-xl border flex items-center space-x-2 font-medium transition-all cursor-pointer ${
                        theme === "dark"
                          ? "bg-[#131415] border-neutral-800 hover:bg-[#1f2022] text-neutral-300"
                          : "bg-neutral-50/80 border-neutral-200 hover:bg-neutral-100 text-neutral-600"
                      }`}
                    >
                      <span>{s.icon}</span>
                      <span className="truncate">{s.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input bar */}
            <div className={`p-3 border-t ${
              theme === "dark" ? "bg-[#1a1c1d] border-neutral-800" : "bg-neutral-50 border-neutral-150"
            }`}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage(inputVal);
                }}
                className="flex items-center space-x-2"
              >
                <input
                  type="text"
                  placeholder="Pregúntale a la IA sobre Cafetería Malaka..."
                  value={inputVal}
                  disabled={isSending}
                  onChange={(e) => setInputVal(e.target.value)}
                  className={`flex-1 text-xs px-3.5 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all ${
                    theme === "dark"
                      ? "bg-[#111213] text-neutral-200 placeholder-neutral-500 border border-neutral-800"
                      : "bg-white text-neutral-800 placeholder-neutral-400 border border-neutral-250"
                  }`}
                />
                <button
                  type="submit"
                  disabled={!inputVal.trim() || isSending}
                  className={`p-2.5 rounded-xl bg-orange-500 text-white hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:hover:bg-orange-500 shadow-sm shadow-orange-500/10 cursor-pointer`}
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating round toggle button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 rounded-full bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center shadow-xl shadow-orange-500/20 cursor-pointer relative"
      >
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" />
        </span>
        {isOpen ? <X className="w-6 h-6 animate-spin-once" /> : <Bot className="w-6 h-6" />}
      </motion.button>
    </div>
  );
};
