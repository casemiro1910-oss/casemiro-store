import React, { useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import {
  Smartphone, Wrench, Users, DollarSign, Plus, Camera,
  CheckCircle2, Trash2, MessageCircle, Copy, Check, LogOut,
  Settings, Eye, CreditCard, QrCode, AlertTriangle, Search,
  ArrowLeft, Cloud, CloudOff
} from 'lucide-react';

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
  const [clientFilter, setClientFilter] = useState('todos');
  const [selectedPayment, setSelectedPayment] = useState('pix');
  const [installments, setInstallments] = useState(1);
  const [pixCopied, setPixCopied] = useState(false);

  const emptyForm = {
    id: '', osNumber: '', clientName: '', clientPhone: '',
    deviceModel: '', devicePass: '', serviceType: 'Troca de Tela',
    clientReport: '', techDiagnosis: '', photos: ['', '', ''],
    signature: '', priceCharged: '', partCost: '', extraCost: '',
    status: 'orcamento', paymentMethod: '', createdAt: ''
  };
  const [formData, setFormData] = useState(emptyForm);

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
      ...formData, id, osNumber,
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
    if (!window.confirm('Deseja apagar permanentemente este cliente e esta OS?')) return;
    if (offlineMode || !user) {
      const updated = orders.filter((o) => o.id !== id);
      setOrders(updated);
      localStorage.setItem('casemiro_orders_local', JSON.stringify(updated));
    } else {
      await deleteDoc(doc(db, 'orders', id));
    }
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
  };

  const handleClientApprove = async (order) => {
    const paymentLabel =
      selectedPayment === 'pix'
        ? `PIX (Chave ${storeConfig.pixKey})`
        : selectedPayment === 'debito'
        ? 'Cartão de Débito'
        : `Crédito ${installments}x`;
    const updated = { ...order, status: 'aprovado', paymentMethod: paymentLabel, approvedAt: new Date().toISOString() };
    if (offlineMode || !user) {
      const list = orders.map((o) => (o.id === order.id ? updated : o));
      setOrders(list);
      localStorage.setItem('casemiro_orders_local', JSON.stringify(list));
    }
    try { await setDoc(doc(db, 'orders', order.id), updated); } catch (_) {}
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
    const approvalLink = `${window.location.origin}${window.location.pathname}?os=${order.id}`;
    const pixValue = (Number(order.priceCharged) * (1 - Number(storeConfig.pixDiscount || 0) / 100)).toFixed(2);
    const msg =
      `Olá *${order.clientName}*, aqui é da *Casemiro Store*! 📱🔧\n\n` +
      `Orçamento da OS *#${order.osNumber}* (${order.deviceModel}):\n` +
      `• *Serviço:* ${order.serviceType}\n` +
      `• *Diagnóstico:* ${order.techDiagnosis || 'Avaliado em bancada'}\n` +
      `• *Valor Total:* R$ ${Number(order.priceCharged).toFixed(2)}\n` +
      `• *Com desconto PIX:* R$ ${pixValue} (Chave: ${storeConfig.pixKey})\n\n` +
      `👉 *Veja as fotos e clique em SIM para autorizar:*\n${approvalLink}`;
    window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const approvedOrDone = orders.filter((o) => ['aprovado', 'pronto', 'entregue'].includes(o.status));
  const totalRevenue = approvedOrDone.reduce((acc, o) => acc + Number(o.priceCharged || 0), 0);
  const totalCosts = approvedOrDone.reduce((acc, o) => acc + Number(o.partCost || 0) + Number(o.extraCost || 0), 0);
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
                <ArrowLeft className="w-3.5 h-3.5" /> Voltar
              </button>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold uppercase text-emerald-400">OS #{o.osNumber}</span>
                <h1 className="text-xl font-bold text-white mt-0.5">{o.deviceModel}</h1>
                <p className="text-sm text-slate-400">Cliente: {o.clientName}</p>
              </div>
              <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${STATUS_MAP[o.status]?.color || ''}`}>
                {STATUS_MAP[o.status]?.label}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-2xl">
                <p className="text-[11px] font-bold uppercase text-slate-400">Relato do Cliente</p>
                <p className="text-sm text-slate-200 mt-1">{o.clientReport || 'Não informado'}</p>
              </div>
              <div className="bg-emerald-950/20 border border-emerald-500/30 p-3.5 rounded-2xl">
                <p className="text-[11px] font-bold uppercase text-emerald-400">Diagnóstico Técnico</p>
                <p className="text-sm text-white mt-1">{o.techDiagnosis || o.serviceType}</p>
              </div>
            </div>

            {o.photos?.some(Boolean) && (
              <div className="grid grid-cols-3 gap-2">
                {o.photos.map((src, i) => src &&
