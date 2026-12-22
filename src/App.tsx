import { useState } from 'react';

export default function App() {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('features');

  const commands = [
    { cmd: '/start', icon: '🚀', desc: 'Botni ishga tushirish (parol so\'raladi)', category: 'main' },
    { cmd: '/help', icon: '📋', desc: 'Barcha buyruqlar ro\'yxati', category: 'main' },
    { cmd: '/cancel', icon: '❌', desc: 'Joriy rejimni bekor qilish', category: 'main' },
    { cmd: '/logout', icon: '🔒', desc: 'Botdan chiqish', category: 'main' },
    { cmd: '/ai <savol>', icon: '🤖', desc: 'AI bilan suhbatlashish', category: 'ai' },
    { cmd: '/time', icon: '🕐', desc: 'Hozirgi vaqtni ko\'rsatish', category: 'info' },
    { cmd: '/weather <shahar>', icon: '🌤', desc: 'Ob-havo ma\'lumotlari', category: 'info' },
    { cmd: '/quote', icon: '💭', desc: 'Motivatsion iqtibos', category: 'info' },
    { cmd: '/stats', icon: '📊', desc: 'Bot statistikasi', category: 'info' },
    { cmd: '/todo', icon: '📋', desc: 'Vazifalar ro\'yxati', category: 'productivity' },
    { cmd: '/note', icon: '📝', desc: 'Eslatma yozish', category: 'productivity' },
    { cmd: '/notes', icon: '📑', desc: 'Barcha eslatmalar', category: 'productivity' },
    { cmd: '/reminder', icon: '⏰', desc: 'Eslatma qo\'yish (vaqt bilan)', category: 'productivity' },
    { cmd: '/reminders', icon: '🔔', desc: 'Barcha eslatmalar', category: 'productivity' },
    { cmd: '/calc', icon: '🧮', desc: 'Kalkulyator', category: 'tools' },
    { cmd: '/translate', icon: '🌍', desc: 'Tarjimon (uz/en/ru)', category: 'tools' },
    { cmd: '/password', icon: '🔐', desc: 'Tasodifiy parol yaratish', category: 'tools' },
    { cmd: '/random', icon: '🎲', desc: 'Tasodifiy son (1-100)', category: 'fun' },
    { cmd: '/game', icon: '🎮', desc: 'Raqamni topish o\'yini', category: 'fun' },
  ];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredCommands = activeTab === 'features' 
    ? commands 
    : commands.filter(c => c.category === activeTab);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white">
      {/* Header */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-72 h-72 bg-blue-500 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-20 right-20 w-96 h-96 bg-purple-500 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-indigo-500 rounded-full blur-3xl animate-pulse delay-500"></div>
        </div>
        
        <div className="relative max-w-6xl mx-auto px-4 py-16 text-center">
          <div className="text-7xl mb-6 animate-bounce">🤖</div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent">
            Kunlik Yordamchi Bot
          </h1>
          <p className="text-xl text-blue-200 max-w-2xl mx-auto mb-4">
            AI bilan kuchaytirilgan Telegram bot — vazifalar, eslatmalar, tarjimon, kalkulyator va boshqalar
          </p>
          <div className="flex flex-wrap gap-3 justify-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-400/30 rounded-full text-red-300 text-sm">
              🔐 Parol himoyalangan
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/20 border border-green-400/30 rounded-full text-green-300 text-sm">
              🤖 AI integratsiya
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/20 border border-blue-400/30 rounded-full text-blue-300 text-sm">
              ⏰ 24/7 ishlash
            </div>
          </div>
          <div className="flex flex-wrap gap-4 justify-center">
            <a href="#commands" className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-semibold transition-all hover:scale-105 shadow-lg shadow-blue-600/30">
              📋 Buyruqlar
            </a>
            <a href="#setup" className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-semibold transition-all hover:scale-105 border border-white/20">
              ⚙️ Sozlash
            </a>
          </div>
        </div>
      </header>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-10">✨ Imkoniyatlar</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-purple-400/50 transition-all hover:scale-105">
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-lg font-semibold mb-2">AI Yordamchi</h3>
            <p className="text-blue-200 text-sm">AI bilan suhbatlashing va savollaringizga javob oling</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-blue-400/50 transition-all hover:scale-105">
            <div className="text-4xl mb-4">📋</div>
            <h3 className="text-lg font-semibold mb-2">Vazifalar</h3>
            <p className="text-blue-200 text-sm">Kunlik vazifalarni qo'shing va boshqaring</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-purple-400/50 transition-all hover:scale-105">
            <div className="text-4xl mb-4">⏰</div>
            <h3 className="text-lg font-semibold mb-2">Eslatmalar</h3>
            <p className="text-blue-200 text-sm">Muhim narsalarni eslatib turadi</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-green-400/50 transition-all hover:scale-105">
            <div className="text-4xl mb-4">🌍</div>
            <h3 className="text-lg font-semibold mb-2">Tarjimon</h3>
            <p className="text-blue-200 text-sm">O'zbek, Ingliz va Rus tillari</p>
          </div>
        </div>
      </section>

      {/* Commands */}
      <section id="commands" className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-8">📋 Buyruqlar ro'yxati</h2>
        
        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          <button 
            onClick={() => setActiveTab('features')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'features' ? 'bg-blue-600 text-white' : 'bg-white/10 text-blue-200 hover:bg-white/20'}`}
          >
            🌟 Barchasi
          </button>
          <button 
            onClick={() => setActiveTab('main')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'main' ? 'bg-blue-600 text-white' : 'bg-white/10 text-blue-200 hover:bg-white/20'}`}
          >
            🚀 Asosiy
          </button>
          <button 
            onClick={() => setActiveTab('ai')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'ai' ? 'bg-blue-600 text-white' : 'bg-white/10 text-blue-200 hover:bg-white/20'}`}
          >
            🤖 AI
          </button>
          <button 
            onClick={() => setActiveTab('info')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'info' ? 'bg-blue-600 text-white' : 'bg-white/10 text-blue-200 hover:bg-white/20'}`}
          >
            ℹ️ Ma'lumot
          </button>
          <button 
            onClick={() => setActiveTab('productivity')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'productivity' ? 'bg-blue-600 text-white' : 'bg-white/10 text-blue-200 hover:bg-white/20'}`}
          >
            📝 Mahsuldorlik
          </button>
          <button 
            onClick={() => setActiveTab('tools')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'tools' ? 'bg-blue-600 text-white' : 'bg-white/10 text-blue-200 hover:bg-white/20'}`}
          >
            🛠 Asboblar
          </button>
          <button 
            onClick={() => setActiveTab('fun')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'fun' ? 'bg-blue-600 text-white' : 'bg-white/10 text-blue-200 hover:bg-white/20'}`}
          >
            🎮 Qiziqarli
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {filteredCommands.map((item, idx) => (
            <div key={idx} className="flex items-center gap-4 bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:border-blue-400/30 transition-all">
              <span className="text-3xl">{item.icon}</span>
              <div>
                <code className="text-blue-300 font-mono font-semibold">{item.cmd}</code>
                <p className="text-blue-200 text-sm mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Setup */}
      <section id="setup" className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-10">⚙️ Botni ishga tushirish</h2>
        
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Step 1 */}
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center font-bold text-sm">1</span>
              <h3 className="text-xl font-semibold">Oddiy ishga tushirish</h3>
            </div>
            <div className="ml-11 flex items-center gap-3">
              <div className="bg-black/30 rounded-lg p-4 font-mono text-sm flex-1">
                <span className="text-green-400">$</span> npm run bot
              </div>
              <button 
                onClick={() => handleCopy('npm run bot')}
                className="px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-all text-sm font-semibold"
              >
                📋
              </button>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center font-bold text-sm">2</span>
              <h3 className="text-xl font-semibold">24/7 rejim (Watchdog)</h3>
            </div>
            <p className="text-blue-200 ml-11 mb-3">
              Botni 24/7 ishlashi uchun watchdog rejimida ishga tushiring:
            </p>
            <div className="ml-11 flex items-center gap-3">
              <div className="bg-black/30 rounded-lg p-4 font-mono text-sm flex-1">
                <span className="text-green-400">$</span> npm run bot:watchdog
              </div>
              <button 
                onClick={() => handleCopy('npm run bot:watchdog')}
                className="px-4 py-3 bg-green-600 hover:bg-green-700 rounded-lg transition-all text-sm font-semibold"
              >
                {copied ? '✅' : '📋'}
              </button>
            </div>
            <div className="ml-11 mt-3 bg-green-500/10 border border-green-500/30 rounded-lg p-3">
              <p className="text-green-300 text-sm">✅ Watchdog botni doimiy tekshiradi va xatolik bo'lsa avtomatik qayta ishga tushiradi.</p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center font-bold text-sm">3</span>
              <h3 className="text-xl font-semibold">Telegram'da botni oching</h3>
            </div>
            <p className="text-blue-200 ml-11">
              Telegram'da botni topib, <code className="bg-white/10 px-2 py-1 rounded">/start</code> buyrug'ini yuboring va parolni kiriting.
            </p>
          </div>
        </div>
      </section>

      {/* AI Section */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-10">🤖 AI Imkoniyatlari</h2>
        <div className="max-w-3xl mx-auto bg-gradient-to-br from-purple-500/10 to-blue-500/10 backdrop-blur-sm rounded-2xl p-8 border border-purple-400/20">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                <span>💬</span> AI Suhbat
              </h3>
              <p className="text-blue-200 text-sm mb-4">
                /ai buyrug'i orqali AI bilan suhbatlashing. Savollaringizga javob oling, yordam so'rang.
              </p>
              <div className="bg-black/30 rounded-lg p-3 font-mono text-xs">
                <p className="text-blue-300">/ai Bugun ob-havo qanday?</p>
                <p className="text-green-300 mt-1">/ai Men uchun reja tuzib ber</p>
              </div>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                <span>🧠</span> Kontekst
              </h3>
              <p className="text-blue-200 text-sm mb-4">
                AI suhbat tarixini eslab qoladi va kontekstga asoslangan javoblar beradi.
              </p>
              <div className="bg-black/30 rounded-lg p-3">
                <p className="text-blue-300 text-xs">✅ Oxirgi 10 ta xabar eslab qolinadi</p>
                <p className="text-blue-300 text-xs mt-1">✅ Kontekstga asoslangan javoblar</p>
                <p className="text-blue-300 text-xs mt-1">✅ API Key ulangan</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-10">🔐 Xavfsizlik va Barqarorlik</h2>
        <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-6">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 text-center">
            <div className="text-4xl mb-3">🔑</div>
            <h3 className="font-semibold mb-1">Parol himoyasi</h3>
            <p className="text-blue-200 text-sm">Botga kirish uchun parol kerak</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 text-center">
            <div className="text-4xl mb-3">🔄</div>
            <h3 className="font-semibold mb-1">Auto-restart</h3>
            <p className="text-blue-200 text-sm">Xatolik bo'lsa avtomatik qayta ishga tushadi</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 text-center">
            <div className="text-4xl mb-3">⏰</div>
            <h3 className="font-semibold mb-1">24/7 Monitoring</h3>
            <p className="text-blue-200 text-sm">Watchdog doimiy nazorat qiladi</p>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-10">🛠 Texnologiyalar</h2>
        <div className="flex flex-wrap justify-center gap-4">
          <span className="px-5 py-3 bg-green-600/20 border border-green-500/30 rounded-xl font-semibold">Node.js</span>
          <span className="px-5 py-3 bg-blue-600/20 border border-blue-500/30 rounded-xl font-semibold">node-telegram-bot-api</span>
          <span className="px-5 py-3 bg-purple-600/20 border border-purple-500/30 rounded-xl font-semibold">AI Integration</span>
          <span className="px-5 py-3 bg-yellow-600/20 border border-yellow-500/30 rounded-xl font-semibold">Watchdog 24/7</span>
          <span className="px-5 py-3 bg-red-600/20 border border-red-500/30 rounded-xl font-semibold">Auto-restart</span>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 py-8 text-center border-t border-white/10">
        <p className="text-blue-300">
          🤖 Kunlik Yordamchi Bot — AI bilan kuchaytirilgan
        </p>
        <p className="text-blue-400 text-sm mt-2">
          Ishga tushirish: <code className="bg-white/10 px-2 py-1 rounded">npm run bot</code> | 
          24/7 rejim: <code className="bg-white/10 px-2 py-1 rounded">npm run bot:watchdog</code>
        </p>
      </footer>
    </div>
  );
}
