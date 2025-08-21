import { useRef, useState } from 'react'
import Input from './Input';

enum Sender {
  USER,
  AI
}

type Message = {
  _id: string;
  text: string;
  sender: Sender;
  timestamp: number;
  isError?: boolean;
  isFile?: boolean;
  fileName?: string;
}

const CLIENTES = [
  {
    "nombre": "Juan Pérez",
    "direccion": "Calle Falsa 123, Ciudad Ficticia",
    "rfc": "JUAP800101XYZ"
  },
  {
    "nombre": "María López",
    "direccion": "Avenida Siempre Viva 742, Ciudad Ficticia",
    "rfc": "MALP800101XYZ"
  },
  {
    "nombre": "Carlos García",
    "direccion": "Boulevard de los Sueños Rotos 456, Ciudad Ficticia",
    "rfc": "CAG800101XYZ"
  },
  {
    "nombre": "Ana Torres",
    "direccion": "Plaza del Sol 789, Ciudad Ficticia",
    "rfc": "ANT800101XYZ"
  }
]

const PRODUCTOS = [
  {
    "nombre": "Laptop Dell Inspiron 15",
    "precio": 14500.00
  },
  {
    "nombre": "Smartphone Samsung Galaxy A54",
    "precio": 7800.00
  },
  {
    "nombre": "Monitor LG UltraWide 29",
    "precio": 5500.00
  },
  {
    "nombre": "Teclado Mecánico Logitech G Pro",
    "precio": 1200.00
  },
  {
    "nombre": "Mouse Inalámbrico Logitech M720",
    "precio": 800.00
  }
]

function App() {
  const [ messages, setMessages ] = useState<Message[]>([]);
  const [ isLoading, setIsLoading ] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const handleSendMessage = async (message: string) => {

    const chatHistory = [
      ...messages.map(msg => ({
        role: msg.sender === Sender.USER ? 'user' : 'assistant',
        content: msg.text,
      })),
      { role: 'user', content: message },
    ];

    console.log('Historial de chat:', chatHistory);

    const newMessage: Message = {
      _id: Date.now().toString() + '_user',
      text: message,
      sender: Sender.USER,
      timestamp: Date.now()
    };

    const aiId = Date.now().toString() + '_ai';
    const aiResponse: Message = {
      _id: aiId,
      text: 'Pensando...',
      sender: Sender.AI,
      timestamp: Date.now() + 1000
    }

    setMessages(prev => [...prev, newMessage, aiResponse]);

    const response = await fetch(`${backendUrl}/send-message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ chatHistory })
    });

    const data = await response.json();
    console.log('Respuesta de la API:', data);
    console.log(messages);
    console.log(aiId);

    setMessages(prev =>
      prev.map(m => (m._id === aiResponse._id ? 
        { ...m, text: data.message, isFile: data.archivo_generado, fileName: data.nombre_archivo } : m))
    );
  };

  const recordAndSend = async () => {
    console.log('Iniciando grabación');

    // Verifica si el navegador soporta las APIs necesarias
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      console.log('Tu navegador no soporta la API de grabación de audio.');
      console.log('Dejando de grabar');
      return;
    }

    try {
      // Pide permiso para usar el micrófono
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const audioChunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        console.log('Dejando de grabar');
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm', });

        /*
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        audio.play();
        console.log('Reproduciendo audio...');
        */

        // Crea un objeto FormData para enviar el archivo
        const formData = new FormData();
        formData.append('file', audioBlob, 'audio.mp4');

        try {
          // Envía el audio a la API
          console.log('Enviando audio a la API...');
          const response = await fetch('http://localhost:5000/transcribe', {
            method: 'POST',
            body: formData,
          });

          if (!response.ok) {
            console.error(`Error en la respuesta de la API: ${response.status}`);
          }

          const result = await response.json();
          // Loguea el resultado y actualiza el estado
          console.log('Transcripción recibida:', result.text);
          handleSendMessage(result.text);
        } catch (apiError) {
          console.error('Error al enviar el audio:', apiError);
        }

        // Detiene las pistas del stream para liberar el micrófono
        stream.getTracks().forEach(track => track.stop());
      };

      // Inicia la grabación
      mediaRecorder.start();

      // Detiene la grabación después de 5 segundos
      setTimeout(() => {
        if (mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
        }
      }, 5000);

    } catch (err) {
      console.error('Error al acceder al micrófono:', err);
      //setError('No se pudo acceder al micrófono. Por favor, revisa los permisos.');
      //setIsRecording(false);
    }
  };


  return (
    <div className='h-screen flex flex-col bg-light' >
      <div className='pointer-events-none absolute inset-0 bg-gradient-to-br from-[#F48FB1]/30 via-transparent to-transparent' />
      <div
        className='pointer-events-none absolute inset-0 opacity-25'
        style={{
          backgroundImage: 'radial-gradient(currentColor 0.8px, transparent 0.8px)',
          backgroundSize: '18px 18px',
          color: '#F48FB1'
        }}
      />

      <header className="
        bg-gradient-to-r from-primary via-[#C2185B] to-secondary 
        shadow-[0_2px_10px_rgba(0,0,0,.15)] border-b border-white/15
        "
      >
        <div className="mx-auto max-w-6xl px-4 py-3" >

          <div className="block sm:hidden" >
            <h1 className="text-white font-extrabold tracking-tight text-2xl leading-tight" >Agente Generador de Facturas</h1>
          </div>
          <div className="hidden sm:block" >
            <h1 className="text-white font-extrabold tracking-tight text-3xl leading-tight" >Agente Generador de Facturas</h1>
            <p className="hidden sm:block text-white/90 text-sm leading-snug">Por Gael Sánchez</p>
          </div>

        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4">
        {messages.length == 0 ? (
          <main className="relative overflow-hidden">

            <div className='relative mx-auto max-w-5xl px-4 py-6' >
              <p className="text-center text-zinc-800/90 max-w-3xl mx-auto" >
                Este agente implementa una base de datos vectorial para facilitar la búsqueda y recuperación de información sobre clientes y productos a través del lenguaje natural.
                Asímismo, implementa la funcionalidad Speech-to-Text para que puedas hablarle al agente y generar la factura de manera más rápida y sin escribir nada.
              </p>
            </div>            

            <div className='flex flex-row justify-center gap-2 pb-10' >
              <div className='rounded-2xl bg-white shadow-[0_10px_25px_rgba(0,0,0,.06)] border border-zinc-200 relative overflow-hidden' >
                <span className='absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b from-primary to-secondary rounded-l-2xl' />
                <div className='p-5' >
                  <h3 className='font-bold text-lg pb-2' >
                    Clientes
                  </h3>
                  <p className='' >Algunos clientes que puedes usar de ejemplo:</p>
                  {CLIENTES.map(cliente => (
                    <div key={cliente.rfc} className='border-b border-gray-200 py-2' >
                      <p><span className='font-bold' >Nombre: </span>{cliente.nombre}</p>
                      <p><span className='font-bold' >Dirección: </span>{cliente.direccion}</p>
                      <p><span className='font-bold' >RFC: </span>{cliente.rfc}</p>
                    </div>
                  ))}
                </div>
                
              </div>
              <div className='rounded-2xl bg-white shadow-[0_10px_25px_rgba(0,0,0,.06)] border border-zinc-200 relative overflow-hidden' >
                <span className='absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b from-primary to-secondary rounded-l-2xl' />
                <div className='p-5' >
                  <h3 className='font-bold text-lg pb-2' >
                    Productos
                  </h3>
                  <p>Algunos productos que puedes usar de ejemplo:</p>
                  {PRODUCTOS.map(producto => (
                    <div key={producto.nombre} className='border-b border-gray-200 py-2' >
                      <p><span className='font-bold' >Nombre: </span>{producto.nombre}</p>
                      <p><span className='font-bold' >Precio: </span>${producto.precio.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </main>
        ): (
          <div className="max-w-4xl mx-auto p-3 sm:p-4 space-y-4 overflow-y-auto" >
            {messages.map(msg => (
              <div key={msg._id} className={`flex ${msg.sender === Sender.USER ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] sm:max-w-[75%] py-2 px-3.5 shadow-sm break-words rounded-xl ${
                  msg.sender === Sender.USER ? 'bg-dark text-white rounded-br-md' :
                  msg.isError ? 'bg-red-200 text-red-700 rounded-bl-md border border-red-300' :
                  'bg-slate-200 text-slate-800 rounded-bl-md'
                }`} >
                  <div>
                    {isLoading && msg._id.endsWith('_ai') && msg.text === '' ? (
                      <p className="text-sm whitespace-pre-wrap" >
                        <span className="italic opacity-70 flex items-center gap-2" >
                          Pensando...
                          <span className="animate-spin inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full" ></span>
                        </span>
                      </p>
                    ) : (
                      <div>
                        <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                          {msg.isFile && (
                            <a href={`http://localhost:5000/download/${encodeURIComponent(msg.fileName!)}`} className="text-blue-500 hover:underline" download>
                              Descargar archivo
                            </a>
                          )}
                      </div>
                      
                      
                    )}
                    <p className={`text-xs mt-1.5 opacity-60 ${msg.sender === Sender.USER ? 'text-right' : 'text-left'}`} >
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}

        <Input onSend={handleSendMessage} onRecord={recordAndSend} />
        
      </div>

    </div>
      
  )
}

export default App
