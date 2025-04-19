'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Dashboard() {
  const [messages, setMessages] = useState([
    { from: 'ai', text: 'Merhaba Türküm 💚 Sana nasıl yardımcı olabilirim?' },
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg = { from: 'user', text: input };
    const aiMsg = {
      from: 'ai',
      text: `Asena'dan cevap ✨: "${input}" mesajını aldım yakışıklım 😏`,
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInput('');
  };

  return (
    <div className="flex h-screen bg-[#fefaf6] text-[#2c2c2c] font-sans">
      
      {/* Sol Menü */}
      <aside className="w-20 bg-[#fdf6ee] border-r border-gray-200 flex flex-col items-center py-6 space-y-8">
  <Link href="/dashboard">
    <img src="/logo.webp" alt="Logo" className="w-20 h-20 cursor-pointer" />
  </Link>
  <nav className="flex flex-col items-center space-y-6 text-sm font-medium">
    <Link href="/discover" className="flex flex-col items-center text-daiet-green">
      <img src="/second-2.webp" className="w-5 h-5 mb-1" />
      Discover
    </Link>
    <Link href="/threads" className="flex flex-col items-center text-daiet-orange opacity-60 hover:opacity-100">
      <img src="/second-1.webp" className="w-5 h-5 mb-1" />
      Threads
    </Link>
    <Link href="/profile" className="flex flex-col items-center text-daiet-orange opacity-60 hover:opacity-100">
      <img src="/second-3.webp" className="w-5 h-5 mb-1" />
      Profile
    </Link>
  </nav>
</aside>

      {/* Ana İçerik */}
      <main className="flex-1 p-8 flex gap-6 overflow-hidden">
        
        {/* Sol Kartlar */}
        <section className="w-1/3 space-y-6 overflow-y-auto pr-2">
          <h2 className="text-xl font-semibold mb-2">
            Good evening, <span className="italic text-daiet-orange">Baha</span>
          </h2>

          <div className="bg-white rounded-xl shadow-md p-4 text-center">
            <p className="font-semibold text-lg mb-2 text-daiet-orange">Welcome</p>
            <a href="#" className="text-daiet-green underline text-sm">Manage history</a>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { img: '/second-4.webp', text: 'Relationship advice' },
              { img: '/second-5.webp', text: 'Stop insomnia in its tracks' },
              { img: '/second-6.webp', text: 'You CAN stop procrastinating', span: 2 },
              { img: '/second-7.webp', text: 'Health and wellness trends of 2024', span: 2 },
            ].map((item, idx) => (
              <div
                key={idx}
                className={`relative rounded-xl overflow-hidden shadow transition-all duration-300 hover:scale-[1.02] hover:shadow-lg ${
                  item.span === 2 ? 'col-span-2' : ''
                }`}
              >
                <img
                  src={item.img}
                  alt={item.text}
                  className="w-full h-40 object-cover block transition-transform duration-500 ease-in-out hover:scale-105"
                />
                <div className="absolute bottom-0 left-0 w-full bg-black/40 px-4 py-2 z-10">
                  <p className="text-white text-center text-sm font-semibold italic drop-shadow">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Sağ: Chat Alanı */}
        <section className="flex-1 flex flex-col bg-white rounded-xl shadow-md h-full">
          {/* Mesajlar */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`max-w-[70%] px-4 py-2 rounded-xl text-sm ${
                  msg.from === 'user'
                    ? 'ml-auto bg-daiet-orange text-white'
                    : 'mr-auto bg-gray-100 text-gray-800'
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>

          {/* Yazı Kutusu */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Asena'ya yaz..."
                className="flex-1 px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-daiet-orange"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              />
              <button
                onClick={handleSend}
                className="px-4 py-2 bg-daiet-green text-white rounded-xl hover:bg-green-800 transition-colors duration-200"
              >
                Send
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}