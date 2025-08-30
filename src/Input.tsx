import { useState } from "react"

interface InputProps {
    onSend: (message: string) => void;
    onRecord: () => void;
    isRecording: boolean;
    isTranscribing: boolean;
}

export default function Input({ onSend, onRecord, isRecording, isTranscribing }: InputProps) {
    const [ msg, setMsg ] = useState<string>('');
    const maxChars = 300;

    const send = () => {
        if (!msg.trim()) return;
        onSend(msg);
        setMsg('');
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
        }
    }

    return (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-3xl px-4 x-30">
            <div className="rounded-full bg-white shadow-[0_10px_30px_rgba(216,27,96,.25)]
                ring-1 ring-zinc-200/70 backdrop-blur supports-[backdrop-filter]:backdrop-blur
                flex items-center gap-2 px-3 py-2 overflow-hidden relative" 
            >
                <textarea
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    placeholder="Genera una factura..."
                    rows={1}
                    maxLength={maxChars}
                    onInput={(e) => {
                        const el = e.currentTarget;
                        el.style.height = "0px";
                        el.style.height = Math.min(el.scrollHeight, 140) + "px";
                    }}
                    onKeyDown={handleKeyDown}
                    className="
                      flex-1 resize-none bg-transparent outline-none
                      text-zinc-800 placeholder:text-zinc-400
                      py-1 sm:py-3 leading-5 max-h-36
                      overflow-auto rounded-full px-4 text-base sm:text-lg
                    "
                    style={{ wordBreak: 'break-word' }}
                />

                {isTranscribing ? (
                    <div className="h-9 w-9 rounded-full grid place-items-center">
                        <svg
                            className="animate-spin h-5 w-5 text-primary"
                            viewBox="0 0 20 20"
                            fill="none"
                            >
                            <circle
                                className="opacity-25"
                                cx="10"
                                cy="10"
                                r="8"
                                stroke="currentColor"
                                strokeWidth="4"
                            />
                            <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M18 10a8 8 0 01-8 8V18a8 8 0 010-16v2a6 6 0 100 12v2a8 8 0 008-8z"
                            />
                            </svg>
                    </div>
                ) : (
                    <button
                        className="h-9 w-9 rounded-full grid place-items-center text-zinc-600 hover:text-primary hover:bg-zinc-100 transition hover:cursor-pointer"
                        aria-label="Voz"
                        type="button"
                        onClick={onRecord}
                    >
                        <svg
                            width="22"
                            height="22"
                            viewBox="0 0 90 90"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                            className={isRecording ? "mic-animating" : ""}
                        >
                            <g>
                                <path
                                    d="M45 70.968c-16.013 0-29.042-13.028-29.042-29.042 0-1.712 1.388-3.099 3.099-3.099 1.712 0 3.099 1.388 3.099 3.099C22.157 54.522 32.404 64.77 45 64.77c12.595 0 22.843-10.248 22.843-22.843 0-1.712 1.387-3.099 3.099-3.099s3.099 1.388 3.099 3.099C74.042 57.94 61.013 70.968 45 70.968z"
                                    fill="currentColor"
                                />
                                <path
                                    d="M45 60.738c-10.285 0-18.7-8.415-18.7-18.7V18.7C26.3 8.415 34.715 0 45 0c10.285 0 18.7 8.415 18.7 18.7v23.337c0 10.285-8.415 18.701-18.7 18.701z"
                                    fill="currentColor"
                                />
                                <path
                                    d="M45 89.213c-1.712 0-3.099-1.387-3.099-3.099V68.655c0-1.712 1.388-3.099 3.099-3.099 1.712 0 3.099 1.387 3.099 3.099v17.459c0 1.712-1.387 3.099-3.099 3.099z"
                                    fill="currentColor"
                                />
                                <path
                                    d="M55.451 90H34.549c-1.712 0-3.099-1.387-3.099-3.099s1.388-3.099 3.099-3.099h20.901c1.712 0 3.099 1.387 3.099 3.099S57.163 90 55.451 90z"
                                    fill="currentColor"
                                />
                            </g>
                        </svg>
                    </button>
                )}

                <button
                    onClick={send}
                    className="
                    h-9 px-4 rounded-full bg-primary text-white font-medium
                    hover:bg-[#C2185B] active:translate-y-[1px] transition
                    shadow-[0_6px_16px_rgba(216,27,96,.35)] hover:cursor-pointer
                    disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!msg.trim()}
                >
                    Enviar
                </button>

            </div>
        </div>
    )
}