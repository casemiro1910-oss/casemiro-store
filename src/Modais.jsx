import React, { useState } from 'react';
import {
  Smartphone, Wrench, Plus, Camera, CheckCircle2, Trash2,
  MessageCircle, Copy, Check, CreditCard, AlertTriangle, ArrowLeft
} from 'lucide-react';

export function ModalDetalhesOS({
  selectedOrder, setSelectedOrder, storeConfig, STATUS_MAP,
  handleUpdateStatus, handleDeleteOrder, buildWhatsAppLink
}) {
  const [copiedPix, setCopiedPix] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState('pix');
  const [installments, setInstallments] = useState(1);

  if (!selectedOrder) return null;

  const baseVal = Number(selectedOrder.price || 0);
  const pixDiscountAmount = baseVal * (Number(storeConfig.pixDiscount || 0) / 100);
  const finalPixVal = Math.max(0, baseVal - pixDiscountAmount);
  const installmentVal = installments > 0 ? baseVal / installments : baseVal;

  const copyPix = () => {
    navigator.clipboard.writeText(storeConfig.pixKey);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm overflow-y-auto p-3 sm:p-6">
      <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-5 my-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <button onClick={() => setSelectedOrder(null)} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Voltar
          </button>
          <span className={`text-xs font-bold px-3 py-1 rounded-full border ${STATUS_MAP[selectedOrder.status]?.color}`}>
            {STATUS_MAP[selectedOrder.status]?.label}
          </span>
        </div>

        <div>
          <h2 className="text-xl font-extrabold">{selectedOrder.clientName}</h2>
          <p className="text-sm text-emerald-400 font-semibold">{selectedOrder.deviceModel} {selectedOrder.imei ? `• IMEI/Série: ${selectedOrder.imei}` : ''}</p>
          <p className="text-xs text-slate-400 mt-1">WhatsApp: {selectedOrder.clientPhone} • Garantia: {storeConfig.warrantyDays} dias</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-2xl">
            <p className="text-[11px] uppercase font-bold text-slate-500">Relato do Cliente</p>
            <p className="text-sm text-slate-200 mt-1">{selectedOrder.clientProblem || 'Não informado'}</p>
          </div>
          <div className="bg-slate-950 border border-emerald-500/20 p-3.5 rounded-2xl">
            <p className="text-[11px] uppercase font-bold text-emerald-400">Diagnóstico Técnico</p>
            <p className="text-sm text-slate-200 mt-1">{selectedOrder.techDiagnosis || 'Em análise na bancada'}</p>
          </div>
        </div>

        {selectedOrder.photos?.length > 0 && (
          <div>
            <p className="text-xs font-bold uppercase text-slate-400 mb-2">Checklist Fotográfico de Entrada ({selectedOrder.photos.length}/3)</p>
            <div className="grid grid-cols-3 gap-2">
              {selectedOrder.photos.map((src, i) => (
                <img key={i} src={src} alt={`Foto ${i + 1}`} className="w-full h-24 object-cover rounded-xl border border-slate-700" />
              ))}
            </div>
          </div>
        )}

        {selectedOrder.signature && (
          <div>
            <p className="text-xs font-bold uppercase text-slate-400 mb-1.5">Assinatura de Entrada do Cliente</p>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2">
              <img src={selectedOrder.signature} alt="Assinatura" className="h-20 mx-auto" />
            </div>
          </div>
        )}

        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Valor do Serviço:</span>
            <span className="font-bold text-white">R$ {baseVal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Custo de Peças:</span>
            <span className="text-rose-400">- R$ {Number(selectedOrder.partCost || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm border-t border-slate-800 pt-2">
            <span className="text-slate-300 font-semibold">Lucro Líquido Previsto:</span>
            <span className="font-extrabold text-emerald-400">R$ {(baseVal - Number(selectedOrder.partCost || 0)).toFixed(2)}</span>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <p className="text-xs font-bold uppercase text-slate-400 mb-2">Simular Pagamento / Cobrança</p>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <button
                type="button"
                onClick={() => setSelectedPayment('pix')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border ${selectedPayment === 'pix' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}
              >
                PIX ({storeConfig.pixDiscount}% OFF)
              </button>
              <button
                type="button"
                onClick={() => setSelectedPayment('cartao')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border ${selectedPayment === 'cartao' ? 'bg-sky-500/20 border-sky-500 text-sky-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}
              >
                Cartão de Crédito
              </button>
            </div>

            {selectedPayment === 'pix' ? (
              <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-emerald-300">Total no PIX: <strong className="text-base">R$ {finalPixVal.toFixed(2)}</strong></p>
                  <p className="text-[11px] text-slate-400">Chave Celular: {storeConfig.pixKey}</p>
                </div>
                <button onClick={copyPix} className="bg-emerald-500 text-slate-950 font-bold text-xs px-3 py-2 rounded-lg flex items-center gap-1">
                  {copiedPix ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedPix ? 'Copiada!' : 'Copiar PIX'}
                </button>
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Parcelas:</span>
                  <select
                    value={installments}
                    onChange={(e) => setInstallments(Number(e.target.value))}
                    className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 10, 12].map((n) => (
                      <option key={n} value={n}>{n}x de R$ {(baseVal / n).toFixed(2)}</option>
                    ))}
                  </select>
                </div>
                <p className="text-xs text-sky-300 flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5" /> {installments}x de <strong>R$ {installmentVal.toFixed(2)}</strong> (Total R$ {baseVal.toFixed(2)})
                </p>
              </div>
            )}
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase text-slate-400 mb-2">Atualizar Status da O.S.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.entries(STATUS_MAP).map(([key, info]) => (
              <button
                key={key}
                onClick={() => handleUpdateStatus(selectedOrder, key)}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition ${selectedOrder.status === key ? info.color : 'bg-slate-950 border-slate-800 text-slate-400'}`}
              >
                {info.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <a
            href={buildWhatsAppLink(selectedOrder)}
            target="_blank"
            rel="noreferrer"
            className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-sm"
          >
            <MessageCircle className="w-4 h-4" /> Enviar Link de Aprovação no WhatsApp
          </a>
          <button
            onClick={() => handleDeleteOrder(selectedOrder.id)}
            className="bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 text-sm"
          >
            <Trash2 className="w-4 h-4" /> Excluir
          </button>
        </div>
      </div>
    </div>
  );
}

export function ModalNovaOS({
  showNewModal, setShowNewModal, newOrder, setNewOrder,
  handlePhotoUpload, handleCreateOrder, SignaturePad
}) {
  if (!showNewModal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm overflow-y-auto p-3 sm:p-6">
      <form onSubmit={handleCreateOrder} className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 my-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-400" /> Nova Ordem de Serviço
          </h2>
          <button type="button" onClick={() => setShowNewModal(false)} className="text-xs text-slate-400 bg-slate-800 px-3 py-1.5 rounded-lg">
            Cancelar
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-400">Nome do Cliente *</label>
            <input required value={newOrder.clientName} onChange={(e) => setNewOrder({ ...newOrder, clientName: e.target.value })} placeholder="Ex: João Silva" className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400">WhatsApp (DDD + Número) *</label>
            <input required value={newOrder.clientPhone} onChange={(e) => setNewOrder({ ...newOrder, clientPhone: e.target.value })} placeholder="85999999999" className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-400">Modelo do Aparelho *</label>
            <input required value={newOrder.deviceModel} onChange={(e) => setNewOrder({ ...newOrder, deviceModel: e.target.value })} placeholder="Ex: Samsung A54 / iPhone 11" className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400">IMEI / Nº de Série (Opcional)</label>
            <input value={newOrder.imei} onChange={(e) => setNewOrder({ ...newOrder, imei: e.target.value })} placeholder="Opcional" className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white" />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-400 flex items-center gap-1">
            <Smartphone className="w-3.5 h-3.5 text-amber-400" /> Defeito Relatado pelo Cliente *
          </label>
          <textarea required rows={2} value={newOrder.clientProblem} onChange={(e) => setNewOrder({ ...newOrder, clientProblem: e.target.value })} placeholder="Ex: Caiu no chão e a tela ficou preta..." className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white" />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-400 flex items-center gap-1">
            <Wrench className="w-3.5 h-3.5 text-emerald-400" /> Diagnóstico Técnico / Serviço a Realizar
          </label>
          <textarea rows={2} value={newOrder.techDiagnosis} onChange={(e) => setNewOrder({ ...newOrder, techDiagnosis: e.target.value })} placeholder="Ex: Troca do módulo frontal OLED com aro..." className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-400">Valor Cobrado (R$)</label>
            <input type="number" step="0.01" value={newOrder.price} onChange={(e) => setNewOrder({ ...newOrder, price: e.target.value })} placeholder="0.00" className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400">Custo da Peça (R$)</label>
            <input type="number" step="0.01" value={newOrder.partCost} onChange={(e) => setNewOrder({ ...newOrder, partCost: e.target.value })} placeholder="0.00" className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white" />
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-emerald-400" /> 3 Fotos Obrigatórias de Entrada ({newOrder.photos.length}/3)
            </label>
            {newOrder.photos.length < 3 && (
              <label className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer">
                + Tirar / Anexar
                <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" />
              </label>
            )}
          </div>
          {newOrder.photos.length < 3 && (
            <p className="text-[11px] text-amber-400 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Anexe frente, verso e laterais para proteger a bancada.
            </p>
          )}
          {newOrder.photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              {newOrder.photos.map((src, idx) => (
                <div key={idx} className="relative">
                  <img src={src} alt="" className="w-full h-20 object-cover rounded-xl border border-slate-700" />
                  <button
                    type="button"
                    onClick={() => setNewOrder({ ...newOrder, photos: newOrder.photos.filter((_, i) => i !== idx) })}
                    className="absolute top-1 right-1 bg-rose-600 text-white rounded-full p-1"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <SignaturePad value={newOrder.signature} onChange={(sig) => setNewOrder({ ...newOrder, signature: sig })} />

        <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm shadow-lg shadow-emerald-950/40">
          <CheckCircle2 className="w-5 h-5" /> Salvar Ordem de Serviço
        </button>
      </form>
    </div>
  );
}
