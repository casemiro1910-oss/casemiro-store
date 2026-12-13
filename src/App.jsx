import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy
} from 'firebase/firestore';
import {
  Smartphone,
  Wrench,
  Users,
  DollarSign,
  Plus,
  Camera,
  CheckCircle2,
  Trash2,
  MessageCircle,
  Copy,
  Check,
  LogOut,
  Settings,
  Eye,
  CreditCard,
  QrCode,
  AlertTriangle,
  Search,
  ArrowLeft,
  PenTool,
  RotateCcw,
  Cloud,
  CloudOff
} from 'lucide-react';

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
      <div className={`${dims} rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-400/40 flex items-center justify-center shadow-lg shadow-emerald-950/50 relative overflow-hidden`}>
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
            const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err) {
      setAuthError('Erro ao autenticar: ' + err.message);
    }
  };

  const handleSaveOrder = async (e) => {
    e.preventDefault();
    const id = formData.id || `OS-${Date.now()}`;
    const osNumber = formData.osNumber || String(Math.floor(1000 + Math.random() * 9000));
    const payload = {
      ...formData,
      id,
      osNumber,
      priceCharged: Number(formData.priceCharged) || 0,
      partCost: Number(formData.partCost) || 0,
      extraCost: Number(formData.extraCost) || 0,
      createdAt: formData.createdAt || new Date().toISOString()
    };

    if (offlineMode || !user) {
      const updated = [payload, ...orders.filter((o) => o.id !== id)];
      setOrders(updated);
      localStorage.setItem('casemiro_orders_local', JSON.stringify(updated));
    } else {
      await setDoc(doc(db, 'orders', id), payload);
    }

    setFormData(emptyForm);
    setActiveTab('orders');
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm('Deseja apagar permanentemente este cliente e as fotos desta OS?')) return;
    if (offlineMode || !user) {
      const updated = orders.filter((o) => o.id !== id);
      setOrders(updated);
      localStorage.setItem('casemiro_orders_local', JSON.stringify(updated));
    } else {
      await deleteDoc(doc(db, 'orders', id));
    }
    if (selectedOrder?.id === id) setSelectedOrder(null);
  };

  const handleStatusChange = async (order, newStatus) => {
    const updated = { ...order, status: newStatus };
    if (offlineMode || !user) {
      const list = orders.map((o) => (o.id === order.id ? updated : o));
      setOrders(list);
      localStorage.setItem('casemiro_orders_local', JSON.stringify(list));
    } else {
      await setDoc(doc(db, 'orders', order.id), updated);
    }
    if (selectedOrder?.id === order.id) setSelectedOrder(updated);
  };

  const handleClientApprove = async (order) => {
    const paymentLabel =
      selectedPayment === 'pix'
        ? `PIX (Chave ${storeConfig.pixKey})`
        : selectedPayment === 'debito'
        ? 'Cartão de Débito'
        : `Crédito ${installments}x`;

    const updated = {
      ...order,
      status: 'aprovado',
      paymentMethod: paymentLabel,
      approvedAt: new Date().toISOString()
    };

    if (offlineMode || !user) {
      const list = orders.map((o) => (o.id === order.id ? updated : o));
      setOrders(list);
      localStorage.setItem('casemiro_orders_local', JSON.stringify(list));
    }
    try {
      await setDoc(doc(db, 'orders', order.id), updated);
    } catch (_) {}

    setClientPortalOrder(updated);
  };

  const handlePhotoUpload = async (idx, file) => {
    if (!file) return;
    const compressed = await compressImage(file);
    const nextPhotos = [...formData.photos];
    nextPhotos[idx] = compressed;
    setFormData({ ...formData, photos: nextPhotos });
  };

  const sendWhatsAppToClient = (order) => {
    const cleanPhone = order.clientPhone.replace(/\D/g, '');
    const fullPhone = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
    const baseUrl = window.location.origin + window.location.pathname;
    const approvalLink = `${baseUrl}?os=${order.id}`;
    const pixValue = (
      Number(order.priceCharged) *
      (1 - Number(storeConfig.pixDiscount || 0) / 100)
    ).toFixed(2);

    const msg =
      `Olá *${order.clientName}*, aqui é da *Casemiro Store*! 📱🔧\n\n` +
      `Segue o orçamento da sua Ordem de Serviço *#${order.osNumber}* (${order.deviceModel}):\n` +
      `• *Serviço:* ${order.serviceType}\n` +
      `• *Diagnóstico Técnico:* ${order.techDiagnosis || 'Avaliado em bancada'}\n` +
      `• *Valor Total:* R$ ${Number(order.priceCharged).toFixed(2)}\n` +
      `• *Valor com desconto no PIX:* R$ ${pixValue} (Chave PIX: ${storeConfig.pixKey})\n\n` +
      `👉 *Veja as fotos do aparelho, escolha a forma de pagamento e clique em SIM para autorizar:*\n${approvalLink}`;

    window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const approvedOrDone = orders.filter((o) =>
    ['aprovado', 'pronto', 'entregue'].includes(o.status)
  );
  const totalRevenue = approvedOrDone.reduce((acc, o) => acc + Number(o.priceCharged || 0), 0);
  const totalCosts = approvedOrDone.reduce(
    (acc, o) => acc + Number(o.partCost || 0) + Number(o.extraCost || 0),
    0
  );
  const totalProfit = totalRevenue - totalCosts;

  if (clientPortalOrder) {
    const o = clientPortalOrder;
    const price = Number(o.priceCharged || 0);
    const pixPrice = price * (1 - Number(storeConfig.pixDiscount || 0) / 100);

    return (
      <div className="min-h-screen bg-[#070b14] text-slate-100 p-4 md:p-8">
        <div className="max-w-xl mx-auto space-y-6">
          <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 p-4 rounded-2xl">
            <CasemiroLogo />
            {user && (
              <button
                onClick={() => {
                  window.history.replaceState({}, '', window.location.pathname);
                  setClientPortalOrder(null);
                }}
                className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-xl flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Voltar ao Painel
              </button>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Ordem de Serviço #{o.osNumber}
                </span>
                <h1 className="text-xl font-bold text-white mt-0.5">{o.deviceModel}</h1>
                <p className="text-sm text-slate-400">Cliente: {o.clientName}</p>
              </div>
              <span
                className={`text-xs font-bold px-3 py-1.5 rounded-full border ${
                  STATUS_MAP[o.status]?.color || ''
                }`}
              >
                {STATUS_MAP[o.status]?.label}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-2xl">
                <p className="text-[11px] font-bold uppercase text-slate-400">Relato na Entrada</p>
                <p className="text-sm text-slate-200 mt-1">
                  {o.clientReport || 'Não informado'}
                </p>
              </div>
              <div className="bg-emerald-950/20 border border-emerald-500/30 p-3.5 rounded-2xl">
                <p className="text-[11px] font-bold uppercase text-emerald-400">
                  Diagnóstico Técnico
                </p>
                <p className="text-sm text-white mt-1">
                  {o.techDiagnosis || o.serviceType}
                </p>
              </div>
            </div>

            {o.photos?.some(Boolean) && (
              <div>
                <p className="text-xs font-bold uppercase text-slate-400 mb-2">
                  Registro Fotográfico da Entrada
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {o.photos.map(
                    (src, i) =>
                      src && (
                        <img
                          key={i}
                          src={src}
                          alt={`Foto ${i + 1}`}
                          className="w-full h-28 object-cover rounded-xl border border-slate-700"
                        />
                      )
                  )}
                </div>
              </div>
            )}

            {o.status === 'aprovado' || o.status === 'pronto' || o.status === 'entregue' ? (
              <div className="bg-emerald-500/15 border border-emerald-500/40 rounded-2xl p-5 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h2 className="text-lg font-extrabold text-white">Serviço Autorizado!</h2>
                <p className="text-sm text-emerald-200">
                  Forma escolhida: <strong>{o.paymentMethod || 'Confirmada'}</strong>. Já iniciamos o procedimento na bancada da Casemiro Store.
                </p>
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                <p className="text-xs font-bold uppercase text-slate-400">
                  1. Escolha a forma de pagamento:
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPayment('pix')}
                    className={`p-3 rounded-2xl border text-left transition ${
                      selectedPayment === 'pix'
                        ? 'bg-emerald-500/20 border-emerald-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <QrCode className="w-5 h-5 text-emerald-400 mb-1" />
                    <div className="text-xs font-bold">PIX</div>
                    <div className="text-[11px] text-emerald-400">
                      -{storeConfig.pixDiscount}% OFF
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPayment('debito')}
                    className={`p-3 rounded-2xl border text-left transition ${
                      selectedPayment === 'debito'
                        ? 'bg-emerald-500/20 border-emerald-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-cyan-400 mb-1" />
                    <div className="text-xs font-bold">Débito</div>
                    <div className="text-[11px] text-slate-400">À vista</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPayment('credito')}
                    className={`p-3 rounded-2xl border text-left transition ${
                      selectedPayment === 'credito'
                        ? 'bg-emerald-500/20 border-emerald-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-purple-400 mb-1" />
                    <div className="text-xs font-bold">Crédito</div>
                    <div className="text-[11px] text-slate-400">Até 12x</div>
                  </button>
                </div>

                {selectedPayment === 'pix' && (
                  <div className="bg-slate-950 border border-emerald-500/30 rounded-2xl p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-400">Valor com desconto PIX:</span>
                      <span className="text-xl font-extrabold text-emerald-400">
                        R$ {pixPrice.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-xs font-mono text-slate-200">
                        Chave PIX: {storeConfig.pixKey}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(storeConfig.pixKey);
                          setPixCopied(true);
                          setTimeout(() => setPixCopied(false), 2500);
                        }}
                        className="text-xs bg-emerald-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
                      >
                        {pixCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {pixCopied ? 'Copiada!' : 'Copiar Chave'}
                      </button>
                    </div>
                  </div>
                )}

                {selectedPayment === 'debito' && (
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex justify-between items-center">
                    <span className="text-xs text-slate-400">Valor no Cartão de Débito:</span>
                    <span className="text-xl font-extrabold text-white">R$ {price.toFixed(2)}</span>
                  </div>
                )}

                {selectedPayment === 'credito' && (
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-400">Parcelamento no Crédito:</span>
                      <select
                        value={installments}
                        onChange={(e) => setInstallments(Number(e.target.value))}
                        className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-sm text-white"
                      >
                        {[1, 2, 3, 4, 5, 6, 10, 12].map((n) => (
                          <option key={n} value={n}>
                            {n}x de R$ {(price / n).toFixed(2)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleClientApprove(o)}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold text-base shadow-lg shadow-emerald-950/50 transition flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-5 h-5" /> SIM, AUTORIZO O SERVIÇO
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!user && !offlineMode) {
    if (authLoading) {
      return (
        <div className="min-h-screen bg-[#070b14] flex items-center justify-center text-emerald-400 font-bold">
          Conectando à Casemiro Store...
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-[#070b14] text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-7 shadow-2xl space-y-6">
          <div className="flex justify-center">
            <CasemiroLogo size="lg" />
          </div>

          <p className="text-center text-sm text-slate-400">
            {isRegister
              ? 'Crie seu login exclusivo de técnico para acessar sua bancada no celular e no computador.'
              : 'Entre com seu e-mail e senha para gerenciar suas Ordens de Serviço.'}
          </p>

          {authError && (
            <div className="bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs p-3.5 rounded-2xl flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase text-slate-400">Seu E-mail</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="casemiro1910@gmail.com"
                className="w-full mt-1.5 bg-slate-950 border border-slate-800 focus:border-emerald-400 rounded-xl px-4 py-3 text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-slate-400">
                Sua Senha (mín. 6 dígitos)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full mt-1.5 bg-slate-950 border border-slate-800 focus:border-emerald-400 rounded-xl px-4 py-3 text-sm text-white outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-extrabold text-sm shadow-lg"
            >
              {isRegister ? 'Criar Conta e Entrar na Bancada' : 'Entrar na Bancada'}
            </button>
          </form>

          <div className="text-center space-y-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setAuthError('');
              }}
              className="text-xs font-bold text-emerald-400 hover:underline block w-full"
            >
              {isRegister
                ? 'Já tenho conta cadastrada → Fazer Login'
                : 'Primeiro acesso? Criar minha conta de técnico'}
            </button>

            <button
              type="button"
              onClick={() => setOfflineMode(true)}
              className="text-xs text-slate-500 hover:text-slate-300"
            >
              Testar sem login (Modo Local Offline)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.deviceModel?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.osNumber?.includes(searchTerm);
    if (!matchesSearch) return false;
    if (clientFilter === 'recusados') return o.status === 'recusado';
    if (clientFilter === 'ativos') return o.status !== 'recusado';
    return true;
  });

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 pb-24 md:pb-8">
      <header className="sticky top-0 z-30 bg-[#070b14]/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <CasemiroLogo />
          <div className="flex items-center gap-2">
            <span
              className={`hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border ${
                offlineMode
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              }`}
            >
              {offlineMode ? <CloudOff className="w-3.5 h-3.5" /> : <Cloud className="w-3.5 h-3.5" />}
              {offlineMode ? 'Modo Local' : 'Nuvem Sincronizada'}
            </span>

            <button
              onClick={() => {
                setFormData(emptyForm);
                setActiveTab('new');
              }}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-lg shadow-emerald-950/40"
            >
              <Plus className="w-4 h-4" /> Nova OS
            </button>

            <button
              onClick={() => {
                if (offlineMode) setOfflineMode(false);
                else signOut(auth);
              }}
              title="Sair"
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 pt-4">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[
            { id: 'dashboard', label: 'Resumo & Lucro', icon: DollarSign },
            { id: 'orders', label: 'Ordens de Serviço', icon: Wrench },
            { id: 'new', label: '+ Abrir Nova OS', icon: Plus },
            { id: 'clients', label: 'Clientes & Recusados', icon: Users },
            { id: 'settings', label: 'Configurações / PIX', icon: Settings }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition ${
                  activeTab === tab.id
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 pt-4 space-y-6">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <p className="text-xs text-slate-400">Na Bancada / Aprovados</p>
                <p className="text-2xl font-extrabold text-white mt-1">
                  {orders.filter((o) => ['avaliacao', 'orcamento', 'aprovado'].includes(o.status)).length}
                </p>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <p className="text-xs text-slate-400">Faturamento Bruto</p>
                <p className="text-2xl font-extrabold text-cyan-400 mt-1">
                  R$ {totalRevenue.toFixed(2)}
                </p>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <p className="text-xs text-slate-400">Gasto com Peças</p>
                <p className="text-2xl font-extrabold text-rose-400 mt-1">
                  R$ {totalCosts.toFixed(2)}
                </p>
              </div>
              <div className="bg-emerald-950/30 border border-emerald-500/40 p-4 rounded-2xl">
                <p className="text-xs text-emerald-300 font-semibold">Lucro Líquido Real</p>
                <p className="text-2xl font-extrabold text-emerald-400 mt-1">
                  R$ {totalProfit.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5">
              <h2 className="text-base font-bold text-white mb-4">Últimas Ordens de Serviço</h2>
              {orders.length === 0 ? (
                <div className="text-center py-10 space-y-3">
                  <Smartphone className="w-10 h-10 text-slate-600 mx-auto" />
                  <p className="text-sm text-slate-400">Nenhuma Ordem de Serviço cadastrada ainda.</p>
                  <button
                    onClick={() => setActiveTab('new')}
                    className="bg-emerald-500 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl"
                  >
                    + Cadastrar Primeira OS
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 6).map((o) => {
                    const profit =
                      Number(o.priceCharged || 0) -
                      Number(o.partCost || 0) -
                      Number(o.extraCost || 0);
                    return (
                      <div
                        key={o.id}
                        className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-emerald-400">#{o.osNumber}</span>
                            <span className="font-bold text-white">{o.clientName}</span>
                            <span className="text-xs text-slate-400">• {o.deviceModel}</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">
                            {o.serviceType} — Cobrado: <strong>R$ {Number(o.priceCharged).toFixed(2)}</strong> | Lucro:{' '}
                            <span className="text-emerald-400 font-bold">R$ {profit.toFixed(2)}</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${STATUS_MAP[o.status]?.color}`}>
                            {STATUS_MAP[o.status]?.label}
                          </span>
                          <button
                            onClick={() => sendWhatsAppToClient(o)}
                            className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
                            title="Enviar Orçamento no WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setClientPortalOrder(o)}
                            className="p-2 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700"
                            title="Ver Tela do Cliente"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Buscar por cliente, modelo do celular ou número da OS..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredOrders.map((o) => {
                const profit =
                  Number(o.priceCharged || 0) -
                  Number(o.partCost || 0) -
                  Number(o.extraCost || 0);
                return (
                  <div
                    key={o.id}
                    className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-mono text-emerald-400">OS #{o.osNumber}</span>
                        <h3 className="text-base font-bold text-white">{o.clientName}</h3>
                        <p className="text-xs text-slate-400">
                          {o.deviceModel} • {o.clientPhone}
                        </p>
                      </div>
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o, e.target.value)}
                        className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold text-white"
                      >
                        {Object.entries(STATUS_MAP).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="bg-slate-950 rounded-2xl p-3 space-y-1.5 text-xs border border-slate-800/80">
                      <p className="text-slate-400">
                        <strong className="text-slate-200">Cliente disse:</strong>{' '}
                        {o.clientReport || '—'}
                      </p>
                      <p className="text-emerald-300">
                        <strong>Laudo Técnico:</strong> {o.techDiagnosis || '—'}
                      </p>
                    </div>

                    {o.photos?.some(Boolean) && (
                      <div className="grid grid-cols-3 gap-2">
                        {o.photos.map(
                          (img, idx) =>
                            img && (
                              <img
                                key={idx}
                                src={img}
                                alt="Aparelho"
                                className="w-full h-20 object-cover rounded-xl border border-slate-800"
                              />
                            )
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                      <div>
                        <span className="text-slate-400">Cobrado: </span>
                        <strong className="text-white">R$ {Number(o.priceCharged).toFixed(2)}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">Lucro: </span>
                        <strong className="text-emerald-400">R$ {profit.toFixed(2)}</strong>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 pt-1">
                      <button
                        onClick={() => sendWhatsAppToClient(o)}
                        className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-xs py-2 rounded-xl flex items-center justify-center gap-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </button>
                      <button
                        onClick={() => setClientPortalOrder(o)}
                        className="bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-bold text-xs py-2 rounded-xl flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Cliente
                      </button>
                      <button
                        onClick={() => {
                          setFormData(o);
                          setActiveTab('new');
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs py-2 rounded-xl"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteOrder(o.id)}
                        className="bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 font-bold text-xs py-2 rounded-xl flex items-center justify-center"
                        title="Apagar OS"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'new' && (
          <form
            onSubmit={handleSaveOrder}
            className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 max-w-3xl mx-auto"
          >
            <h2 className="text-lg font-extrabold text-white">
              {formData.id ? `Editar OS #${formData.osNumber}` : 'Nova Ordem de Serviço'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-400">Nome do Cliente *</label>
                <input
                  required
                  value={formData.clientName}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  placeholder="Ex: João da Silva"
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400">WhatsApp do Cliente *</label>
                <input
                  required
                  value={formData.clientPhone}
                  onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                  placeholder="85999999999"
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400">Modelo do Aparelho *</label>
                <input
                  required
                  value={formData.deviceModel}
                  onChange={(e) => setFormData({ ...formData, deviceModel: e.target.value })}
                  placeholder="Ex: Samsung A54 / Moto G84"
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400">Senha da Tela / Padrão</label>
                <input
                  value={formData.devicePass}
                  onChange={(e) => setFormData({ ...formData, devicePass: e.target.value })}
                  placeholder="Ex: 1234 ou Não forneceu"
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-amber-300">
                  O que o cliente relatou (Versão do Cliente)
                </label>
                <textarea
                  rows={3}
                  value={formData.clientReport}
                  onChange={(e) => setFormData({ ...formData, clientReport: e.target.value })}
                  placeholder="Ex: Disse que parou de carregar sozinho..."
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-emerald-400">
                  Diagnóstico Técnico Real (O que você encontrou)
                </label>
                <textarea
                  rows={3}
                  value={formData.techDiagnosis}
                  onChange={(e) => setFormData({ ...formData, techDiagnosis: e.target.value })}
                  placeholder="Ex: Conector oxidado por umidade / placa com consumo..."
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase text-slate-400 block mb-2">
                3 Fotos de Entrada (Frente, Traseira e Detalhe/Conector)
              </label>
              <div className="grid grid-cols-3 gap-3">
                {['Frente', 'Traseira', 'Detalhe'].map((label, idx) => (
                  <label
                    key={idx}
                    className="h-28 rounded-2xl border-2 border-dashed border-slate-700 hover:border-emerald-400 bg-slate-950 flex flex-col items-center justify-center cursor-pointer overflow-hidden relative"
                  >
                    {formData.photos[idx] ? (
                      <img
                        src={formData.photos[idx]}
                        alt={label}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        <Camera className="w-5 h-5 text-emerald-400 mb-1" />
                        <span className="text-[11px] font-bold text-slate-400">{label}</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(idx, e.target.files?.[0])}
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div>
                <label className="text-xs font-bold text-slate-400">Valor Cobrado (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.priceCharged}
                  onChange={(e) => setFormData({ ...formData, priceCharged: e.target.value })}
                  placeholder="250.00"
                  className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400">Custo da Peça (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.partCost}
                  onChange={(e) => setFormData({ ...formData, partCost: e.target.value })}
                  placeholder="95.00"
                  className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-xs text-slate-400">Seu Lucro Líquido:</span>
                <span className="text-xl font-extrabold text-emerald-400">
                  R${' '}
                  {(
                    (Number(formData.priceCharged) || 0) -
                    (Number(formData.partCost) || 0) -
                    (Number(formData.extraCost) || 0)
                  ).toFixed(2)}
                </span>
              </div>
            </div>

            <SignaturePad
              value={formData.signature}
              onChange={(sig) => setFormData({ ...formData, signature: sig })}
            />

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm shadow-lg"
            >
              Salvar Ordem de Serviço na Nuvem
            </button>
          </form>
        )}

        {activeTab === 'clients' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white">Gerenciar Clientes</h2>
              <div className="flex gap-2">
                {[
                  { id: 'todos', label: 'Todos' },
                  { id: 'ativos', label: 'Fecharam / Em Aberto' },
                  { id: 'recusados', label: 'Não Vão Fazer' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setClientFilter(f.id)}
                    className={`text-xs px-3 py-1.5 rounded-xl font-bold ${
                      clientFilter === f.id
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredOrders.map((o) => (
                <div
                  key={o.id}
                  className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-sm text-white">{o.clientName}</p>
                    <p className="text-xs text-slate-400">
                      {o.deviceModel} • {o.clientPhone} •{' '}
                      <span className="text-emerald-400">{STATUS_MAP[o.status]?.label}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {o.status !== 'recusado' && (
                      <button
                        onClick={() => handleStatusChange(o, 'recusado')}
                        className="text-xs bg-amber-500/15 text-amber-300 px-3 py-1.5 rounded-xl font-bold"
                      >
                        Marcar Não Vai Fazer
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteOrder(o.id)}
                      className="text-xs bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Apagar Cliente
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xl mx-auto space-y-4">
            <h2 className="text-base font-bold text-white">Configurações da Casemiro Store</h2>
            <div>
              <label className="text-xs font-bold text-slate-400">Chave PIX Oficial</label>
              <input
                value={storeConfig.pixKey}
                onChange={(e) => setStoreConfig({ ...storeConfig, pixKey: e.target.value })}
                className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-400">Desconto no PIX (%)</label>
                <input
                  type="number"
                  value={storeConfig.pixDiscount}
                  onChange={(e) =>
                    setStoreConfig({ ...storeConfig, pixDiscount: Number(e.target.value) })
                  }
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400">Garantia Padrão (Dias)</label>
                <input
                  type="number"
                  value={storeConfig.warrantyDays}
                  onChange={(e) =>
                    setStoreConfig({ ...storeConfig, warrantyDays: Number(e.target.value) })
                  }
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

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
    ctx.lineJoin = 'round';

    if (value && value.startsWith('data:image')) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      };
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

  const startDraw = (e) => {
    setDrawing(true);
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!drawing) return;
    if (e.cancelable) e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    if (!drawing) return;
    setDrawing(false);
    onChange(canvasRef.current.toDataURL('image/png'));
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onChange('');
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5 text-emerald-400" /> Assinatura do Cliente na Tela
        </label>
        <button
          type="button"
          onClick={clearCanvas}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 bg-slate-800 px-2.5 py-1 rounded-lg"
        >
          <RotateCcw className="w-3 h-3" /> Limpar
        </button>
      </div>
      <div className="rounded-xl border border-slate-700 bg-slate-950/90 overflow-hidden touch-none">
        <canvas
          ref={canvasRef}
          width={500}
          height={140}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
          className="w-full h-32 cursor-crosshair block"
        />
      </div>
      <p className="text-[11px] text-slate-500">Peça para o cliente assinar com o dedo no quadro acima.</p>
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
        const MAX_W = 800;
        const scale = Math.min(1, MAX_W / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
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
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [offlineMode, setOfflineMode] = useState(false);

  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [clientFilter, setClientFilter] = useState('todos');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [clientPortalOrder, setClientPortalOrder] = useState(null);

  const [storeConfig, setStoreConfig] = useState(() => {
    const saved = localStorage.getItem('casemiro_config');
    return saved
      ? JSON.parse(saved)
      : {
          pixKey: '85985591970',
          pixDiscount: 5,
          warrantyDays: 90,
          storePhone: '85985591970'
        };
  });

  const [selectedPayment, setSelectedPayment] = useState('pix');
  const [installments, setInstallments] = useState(1);
  const [pixCopied, setPixCopied] = useState(false);

  const emptyForm = {
    id: '',
    osNumber: '',
    clientName: '',
    clientPhone: '',
    deviceModel: '',
    devicePass: '',
    serviceType: 'Troca de Tela',
    clientReport: '',
    techDiagnosis: '',
    photos: ['', '', ''],
    signature: '',
    priceCharged: '',
    partCost: '',
    extraCost: '',
    status: 'orcamento',
    paymentMethod: '',
    createdAt: ''
  };
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const osId = params.get('os');
    if (osId) {
      const unsub = onSnapshot(doc(db, 'orders', osId), (snap) => {
        if (snap.exists()) {
          setClientPortalOrder({ id: snap.id, ...snap.data() });
        }
      });
      return () => unsub();
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (offlineMode) {
      const local = localStorage.getItem('casemiro_orders_local');
      if (local) setOrders(JSON.parse(local));
      return;
    }
    if (!user) return;

    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setOrders(list);
        localStorage.setItem('casemiro_orders_local', JSON.stringify(list));
      },
      (err) => {
        console.error('Erro Firestore:', err);
      }
    );
    return () => unsub();
  }, [user, offlineMode]);

  useEffect(() => {
    localStorage.setItem('casemiro_config', JSON.stringify(storeConfig));
  }, [storeConfig]);
