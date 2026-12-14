import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import {
  Smartphone, Wrench, Users, DollarSign, Plus, CheckCircle2,
  LogOut, Settings, Eye, Search, Cloud, CloudOff
} from 'lucide-react';
import { ModalDetalhesOS, ModalNovaOS } from './Modais';

export default function Painel({
  auth, db, user, authLoading, offlineMode, setOfflineMode,
  orders, setOrders, storeConfig, setStoreConfig,
  clientPortalOrder, setClientPortalOrder,
  CasemiroLogo, SignaturePad, compressImage, STATUS_MAP
}) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newOrder, setNewOrder] = useState({
    clientName: '', clientPhone: '', deviceModel: '', imei: '',
    clientProblem: '', techDiagnosis: '', price: '', partCost: '',
    photos: [], signature: ''
  });

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isRegister) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    } catch {
      setAuthError('Erro ao autenticar. Verifique e-mail/senha ou domínio no Firebase.');
    }
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 3 - newOrder.photos.length);
    const compressed = await Promise.all(files.map(compressImage));
    setNewOrder((prev) => ({ ...prev, photos: [...prev.photos, ...compressed].slice(0, 3) }));
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (newOrder.photos.length < 3) {
      alert('Anexe as 3 fotos obrigatórias de entrada do aparelho.');
      return;
    }
    const id = 'OS-' + Date.now().toString().slice(-6);
    const orderData = {
      ...newOrder, id, status: 'avaliacao',
      price: Number(newOrder.price || 0),
      partCost: Number(newOrder.partCost || 0),
      createdAt: new Date().toISOString()
    };
    if (offlineMode) {
      const updated = [orderData, ...orders];
      setOrders(updated);
      localStorage.setItem('casemiro_orders_local', JSON.stringify(updated));
    } else {
      await setDoc(doc(db, 'orders', id), orderData);
    }
    setNewOrder({ clientName: '', clientPhone: '', deviceModel: '', imei: '', clientProblem: '', techDiagnosis: '', price: '', partCost: '', photos: [], signature: '' });
    setShowNewModal(false);
  };

  const handleUpdateStatus = async (order, status) => {
    const updatedOrder = { ...order, status };
    if (offlineMode) {
      const updated = orders.map((o) => (o.id === order.id ? updatedOrder : o));
      setOrders(updated);
      localStorage.setItem('casemiro_orders_local', JSON.stringify(updated));
    } else {
      await setDoc(doc(db, 'orders', order.id), updatedOrder, { merge: true });
    }
    setSelectedOrder(updatedOrder);
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm('Excluir esta Ordem de Serviço?')) return;
    if (offlineMode) {
      const updated = orders.filter((o) => o.id !== id);
      setOrders(updated);
      localStorage.setItem('casemiro_orders_local', JSON.stringify(updated));
    } else {
      await deleteDoc(doc(db, 'orders', id));
    }
    setSelectedOrder(null);
  };

  const buildWhatsAppLink = (order) => {
    const phone = (order.clientPhone || '').replace(/\D/g, '');
    const fullPhone = phone.startsWith('55') ? phone : `55${phone}`;
    const portalUrl = `${window.location.origin}/?os=${order.id}`;
    const msg = `Olá *${order.clientName}*! Aqui é da *Casemiro Store*.\n\nSua Ordem de Serviço *#${order.id}* (${order.deviceModel}) foi atualizada:\n*Status:* ${STATUS_MAP[order.status]?.label}\n*Diagnóstico:* ${order.techDiagnosis || order.clientProblem}\n*Valor:* R$ ${Number(order.price || 0).toFixed(2)}\n\nVeja as fotos e aprove online aqui:\n${portalUrl}`;
    return `https://wa.me/${fullPhone}?text=${encodeURIComponent(msg)}`;
  };

  if (clientPortalOrder) {
    const o = clientPortalOrder;
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 p-4 flex items-center justify-center">
        <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-2xl">
          <CasemiroLogo size="md" />
          <div className="border-t border-slate-800 pt-4">
            <span className="text-xs font-bold uppercase text-emerald-400">Ordem de Serviço #{o.id}</span>
            <h1 className="text-xl font-extrabold mt-1">{o.deviceModel}</h1>
            <p className="text-sm text-slate-400">Cliente: {o.clientName}</p>
          </div>
          <div className={`inline-block px-3 py-1.5 rounded-full text-xs font-bold border ${STATUS_MAP[o.status]?.color}`}>
            {STATUS_MAP[o.status]?.label}
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2 text-sm">
            <p><strong className="text-slate-400">Defeito relatado:</strong> {o.clientProblem}</p>
            <p><strong className="text-slate-400">Diagnóstico técnico:</strong> {o.techDiagnosis || 'Em avaliação'}</p>
            <p className="text-lg font-extrabold text-emerald-400 pt-2">Valor: R$ {Number(o.price || 0).toFixed(2)}</p>
          </div>
          {o.photos?.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {o.photos.map((src, i) => (
                <img key={i} src={src} alt="" className="w-full h-24 object-cover rounded-xl border border-slate-700" />
              ))}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={async () => {
                await setDoc(doc(db, 'orders', o.id), { status: 'aprovado' }, { merge: true });
                alert('Orçamento aprovado com sucesso! A bancada já foi notificada.');
              }}
              className="bg-emerald-500 text-slate-950 font-extrabold py-3 rounded-xl text-sm"
            >
              Aprovar Serviço
            </button>
            <button
              onClick={async () => {
                await setDoc(doc(db, 'orders', o.id), { status: 'recusado' }, { merge: true });
                alert('Orçamento recusado. Entre em contato para retirada.');
              }}
              className="bg-slate-800 text-rose-400 font-bold py-3 rounded-xl text-sm"
            >
              Não Vou Fazer
            </button>
          </div>
          <button onClick={() => { window.history.replaceState({}, '', '/'); setClientPortalOrder(null); }} className="w-full text-xs text-slate-500 pt-2">
            Acesso Técnico (Bancada)
          </button>
        </div>
      </div>
    );
  }

  if (authLoading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-emerald-400 font-bold">Carregando bancada...</div>;

  if (!user && !offlineMode) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-7 space-y-6 shadow-2xl">
          <CasemiroLogo size="lg" />
          <form onSubmit={handleAuth} className="space-y-4">
            <input type="email" required placeholder="E-mail do técnico" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white" />
            <input type="password" required placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white" />
            {authError && <p className="text-xs text-rose-400">{authError}</p>}
            <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3.5 rounded-xl text-sm">
              {isRegister ? 'Criar Minha Conta' : 'Entrar na Bancada'}
            </button>
          </form>
          <div className="flex flex-col gap-2 text-center">
            <button onClick={() => setIsRegister(!isRegister)} className="text-xs text-emerald-400 font-semibold">
              {isRegister ? 'Já tem conta? Fazer login' : 'Primeiro acesso? Criar minha conta'}
            </button>
            <button onClick={() => setOfflineMode(true)} className="text-xs text-slate-400 underline">
              Entrar em Modo Bancada Local (Sem login)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredOrders = orders.filter((o) =>
    [o.clientName, o.deviceModel, o.id, o.clientPhone].some((v) => (v || '').toLowerCase().includes(searchTerm.toLowerCase()))
  );
  const totalRevenue = orders.filter((o) => o.status === 'entregue').reduce((acc, o) => acc + Number(o.price || 0), 0);
  const totalProfit = orders.filter((o) => o.status === 'entregue').reduce((acc, o) => acc + (Number(o.price || 0) - Number(o.partCost || 0)), 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <CasemiroLogo size="md" />
        <div className="flex items-center gap-2">
          <span className="text-[11px] px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 flex items-center gap-1 text-slate-400">
            {offlineMode ? <CloudOff className="w-3 h-3 text-amber-400" /> : <Cloud className="w-3 h-3 text-emerald-400" />}
            {offlineMode ? 'Local' : 'Nuvem'}
          </span>
          <button onClick={() => (offlineMode ? setOfflineMode(false) : signOut(auth))} className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-400">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-5">
        {activeTab === 'dashboard' && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <p className="text-xs text-slate-400">O.S. Ativas</p>
                <p className="text-2xl font-extrabold mt-1">{orders.filter((o) => !['entregue', 'recusado'].includes(o.status)).length}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                <p className="text-xs text-slate-400">Faturamento</p>
                <p className="text-xl font-extrabold text-sky-400 mt-1">R$ {totalRevenue.toFixed(2)}</p>
              </div>
              <div className="col-span-2 sm:col-span-1 bg-slate-900 border border-emerald-500/30 p-4 rounded-2xl">
                <p className="text-xs text-emerald-400">Lucro Líquido</p>
                <p className="text-xl font-extrabold text-emerald-400 mt-1">R$ {totalProfit.toFixed(2)}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Buscar cliente, aparelho ou O.S..." className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white" />
              </div>
              <button onClick={() => setShowNewModal(true)} className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 rounded-xl flex items-center gap-1.5 text-sm">
                <Plus className="w-4 h-4" /> Nova O.S.
              </button>
            </div>

            <div className="space-y-3">
              {filteredOrders.length === 0 && (
                <div className="text-center py-12 bg-slate-900/50 border border-slate-800 rounded-3xl text-slate-500 text-sm">
                  Nenhuma Ordem de Serviço encontrada. Toque em <strong>+ Nova O.S.</strong> para começar.
                </div>
              )}
              {filteredOrders.map((o) => (
                <div key={o.id} onClick={() => setSelectedOrder(o)} className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-emerald-400 font-bold">#{o.id}</span>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${STATUS_MAP[o.status]?.color}`}>{STATUS_MAP[o.status]?.label}</span>
                    </div>
                    <h3 className="font-bold text-base">{o.clientName} — <span className="text-slate-300 font-normal">{o.deviceModel}</span></h3>
                    <p className="text-xs text-slate-400 line-clamp-1">{o.techDiagnosis || o.clientProblem}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-extrabold text-emerald-400">R$ {Number(o.price || 0).toFixed(2)}</p>
                    <span className="text-[11px] text-slate-500 flex items-center justify-end gap-1 mt-1"><Eye className="w-3 h-3" /> Abrir</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'clientes' && (
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold">Clientes Registrados</h2>
            {Array.from(new Map(orders.map((o) => [o.clientPhone, o])).values()).map((c) => (
              <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <p className="font-bold">{c.clientName}</p>
                  <p className="text-xs text-slate-400">{c.clientPhone} • Último: {c.deviceModel}</p>
                </div>
                <a href={`https://wa.me/55${(c.clientPhone || '').replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-3 py-2 rounded-xl">
                  WhatsApp
                </a>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'config' && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
            <h2 className="text-lg font-extrabold">Configurações da Casemiro Store</h2>
            <div>
              <label className="text-xs font-bold text-slate-400">Chave PIX da Loja</label>
              <input value={storeConfig.pixKey} onChange={(e) => setStoreConfig({ ...storeConfig, pixKey: e.target.value })} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-400">Desconto PIX (%)</label>
                <input type="number" value={storeConfig.pixDiscount} onChange={(e) => setStoreConfig({ ...storeConfig, pixDiscount: Number(e.target.value) })} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400">Garantia Padrão (Dias)</label>
                <input type="number" value={storeConfig.warrantyDays} onChange={(e) => setStoreConfig({ ...storeConfig, warrantyDays: Number(e.target.value) })} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white" />
              </div>
            </div>
            <p className="text-xs text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Configurações salvas automaticamente neste aparelho.</p>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 flex justify-around py-2.5 z-30">
        <button onClick={() => setActiveTab('dashboard')} className={`flex flex-col items-center text-xs font-bold ${activeTab === 'dashboard' ? 'text-emerald-400' : 'text-slate-500'}`}>
          <Wrench className="w-5 h-5 mb-0.5" /> Bancada
        </button>
        <button onClick={() => setActiveTab('clientes')} className={`flex flex-col items-center text-xs font-bold ${activeTab === 'clientes' ? 'text-emerald-400' : 'text-slate-500'}`}>
          <Users className="w-5 h-5 mb-0.5" /> Clientes
        </button>
        <button onClick={() => setActiveTab('config')} className={`flex flex-col items-center text-xs font-bold ${activeTab === 'config' ? 'text-emerald-400' : 'text-slate-500'}`}>
          <Settings className="w-5 h-5 mb-0.5" /> Ajustes
        </button>
      </nav>

      <ModalDetalhesOS
        selectedOrder={selectedOrder} setSelectedOrder={setSelectedOrder}
        storeConfig={storeConfig} STATUS_MAP={STATUS_MAP}
        handleUpdateStatus={handleUpdateStatus} handleDeleteOrder={handleDeleteOrder}
        buildWhatsAppLink={buildWhatsAppLink}
      />
      <ModalNovaOS
        showNewModal={showNewModal} setShowNewModal={setShowNewModal}
        newOrder={newOrder} setNewOrder={setNewOrder}
        handlePhotoUpload={handlePhotoUpload} handleCreateOrder={handleCreateOrder}
        SignaturePad={SignaturePad}
      />
    </div>
  );
}
