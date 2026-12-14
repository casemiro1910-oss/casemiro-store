import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { PenTool, RotateCcw } from 'lucide-react';
import Painel from './Painel';

const firebaseConfig = {
  apiKey: "AIzaSyDFThNQ1srhZjw6-d9GcG3EFI3abgX_u7c",
  authDomain: "casemiro-store.firebaseapp.com",
  projectId: "casemiro-store",
  storageBucket: "casemiro-store.firebasestorage.app",
  messagingSenderId: "1055209695907",
  appId: "1:1055209695907:web:d7cab462e4b96011ce2d16",
  measurementId: "G-G93RMPRRW2"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const CasemiroLogo = ({ size = 'md' }) => {
  const dims = size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';
  const textTitle = size === 'lg' ? 'text-2xl' : 'text-lg';
  return (
    <div className="flex items-center gap-3 select-none">
      <div className={`${dims} rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-400/40 flex items-center justify-center shadow-lg shadow-emerald-950/50`}>
        <svg viewBox="0 0 48 48" className="w-7 h-7" fill="none">
          <rect x="13" y="5" width="22" height="38" rx="4" stroke="#34d399" strokeWidth="2.5" fill="#090d16" />
          <line x1="21" y1="9" x2="27" y2="9" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
          <path d="M25 16L19 25H24L23 33L29 24H24L25 16Z" fill="#10b981" stroke="#6ee7b7" strokeWidth="1" strokeLinejoin="round" />
        </svg>
      </div>
      <div>
        <div className={`${textTitle} font-extrabold tracking-tight leading-none text-white`}>
          Casemiro <span className="text-emerald-400">Store</span>
        </div>
        <div className="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-semibold mt-1">
          Assistência Técnica Especializada
        </div>
      </div>
    </div>
  );
};

const SignaturePad = ({ value, onChange }) => {
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    if (value && value.startsWith('data:image')) {
      const img = new Image();
      img.onload = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(img, 0, 0); };
      img.src = value;
    }
  }, []);

  const getCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDraw = (e) => { setDrawing(true); const ctx = canvasRef.current.getContext('2d'); const { x, y } = getCoords(e); ctx.beginPath(); ctx.moveTo(x, y); };
  const draw = (e) => { if (!drawing) return; if (e.cancelable) e.preventDefault(); const ctx = canvasRef.current.getContext('2d'); const { x, y } = getCoords(e); ctx.lineTo(x, y); ctx.stroke(); };
  const endDraw = () => { if (!drawing) return; setDrawing(false); onChange(canvasRef.current.toDataURL('image/png')); };
  const clearCanvas = () => { const canvas = canvasRef.current; canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height); onChange(''); };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5 text-emerald-400" /> Assinatura do Cliente na Tela
        </label>
        <button type="button" onClick={clearCanvas} className="text-xs text-slate-400 bg-slate-800 px-2.5 py-1 rounded-lg flex items-center gap-1">
          <RotateCcw className="w-3 h-3" /> Limpar
        </button>
      </div>
      <div className="rounded-xl border border-slate-700 bg-slate-950 overflow-hidden touch-none">
        <canvas ref={canvasRef} width={500} height={140} onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw} onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw} className="w-full h-32 block" />
      </div>
    </div>
  );
};

const compressImage = (file) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 800 / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.68));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });

const STATUS_MAP = {
  avaliacao: { label: 'Em Avaliação', color: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  orcamento: { label: 'Aguardando Aprovação', color: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  aprovado: { label: 'Aprovado / Bancada', color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  pronto: { label: 'Pronto p/ Retirada', color: 'bg-purple-500/15 text-purple-300 border-purple-500/30' },
  entregue: { label: 'Concluído / Entregue', color: 'bg-slate-700/50 text-slate-300 border-slate-600' },
  recusado: { label: 'Não Vai Fazer', color: 'bg-rose-500/15 text-rose-300 border-rose-500/30' }
};

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  const [orders, setOrders] = useState([]);
  const [clientPortalOrder, setClientPortalOrder] = useState(null);
  const [storeConfig, setStoreConfig] = useState(() => {
    const saved = localStorage.getItem('casemiro_config');
    return saved ? JSON.parse(saved) : { pixKey: '85985591970', pixDiscount: 5, warrantyDays: 90, storePhone: '85985591970' };
  });

  useEffect(() => {
    const osId = new URLSearchParams(window.location.search).get('os');
    if (osId) {
      return onSnapshot(doc(db, 'orders', osId), (snap) => {
        if (snap.exists()) setClientPortalOrder({ id: snap.id, ...snap.data() });
      });
    }
  }, []);

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setAuthLoading(false); }), []);

  useEffect(() => {
    if (offlineMode) {
      const local = localStorage.getItem('casemiro_orders_local');
      if (local) setOrders(JSON.parse(local));
      return;
    }
    if (!user) return;
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setOrders(list);
      localStorage.setItem('casemiro_orders_local', JSON.stringify(list));
    });
  }, [user, offlineMode]);

  useEffect(() => { localStorage.setItem('casemiro_config', JSON.stringify(storeConfig)); }, [storeConfig]);

  return (
    <Painel
      auth={auth} db={db} user={user} authLoading={authLoading}
      offlineMode={offlineMode} setOfflineMode={setOfflineMode}
      orders={orders} setOrders={setOrders}
      storeConfig={storeConfig} setStoreConfig={setStoreConfig}
      clientPortalOrder={clientPortalOrder} setClientPortalOrder={setClientPortalOrder}
      CasemiroLogo={CasemiroLogo} SignaturePad={SignaturePad}
      compressImage={compressImage} STATUS_MAP={STATUS_MAP}
    />
  );
}
