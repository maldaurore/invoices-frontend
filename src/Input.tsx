import { useState } from "react"

interface InputProps {
    onSend: (message: string) => void;
    onRecord: () => void;
}

export default function Input({ onSend, onRecord }: InputProps) {
    const [ msg, setMsg ] = useState<string>('');

    const send = () => {
        onSend(msg);
        setMsg('');
    }

    return (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-3xl px-4 x-30">
            <div className="rounded-full bg-white shadow-[0_10px_30px_rgba(216,27,96,.25)]
                ring-1 ring-zinc-200/70 backdrop-blur supports-[backdrop-filter]:backdrop-blur
                flex items-center gap-2 px-3 py-2" 
            >
                <textarea
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    placeholder="Genera una factura para el cliente..."
                    rows={1}
                    onInput={(e) => {
                        const el = e.currentTarget;
                        el.style.height = "0px";
                        el.style.height = Math.min(el.scrollHeight, 140) + "px";
                    }}
                    className="
                      flex-1 resize-none bg-transparent outline-none
                      text-zinc-800 placeholder:text-zinc-400
                      py-3 leading-5 max-h-36
                    "
                />

                <button
                    className="h-9 w-9 rounded-full grid place-items-center text-zinc-600 hover:text-primary hover:bg-zinc-100 transition"
                    aria-label="Voz"
                    type="button"
                    onClick={onRecord}
                >
                    🎙️
                </button>

                <button
                    onClick={send}
                    className="
                    h-9 px-4 rounded-full bg-primary text-white font-medium
                    hover:bg-[#C2185B] active:translate-y-[1px] transition
                    shadow-[0_6px_16px_rgba(216,27,96,.35)]
                    disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!msg.trim()}
                >
                    Enviar
                </button>

            </div>
        </div>
    )
}