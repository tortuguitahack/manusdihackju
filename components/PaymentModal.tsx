import React, { useState } from 'react';
import { X, CreditCard, QrCode, Bitcoin, CheckCircle2, Download, Loader2, Wallet, ShieldCheck, ExternalLink, Smartphone } from 'lucide-react';
import { MarketplaceItem } from '../types';

interface PaymentModalProps {
  item: MarketplaceItem;
  onClose: () => void;
  onPurchaseComplete?: (itemId: string) => void;
}

type PaymentMethod = 'stripe' | 'paypal' | 'apple' | 'google' | 'crypto' | 'qr';

const PaymentModal: React.FC<PaymentModalProps> = ({ item, onClose, onPurchaseComplete }) => {
  const [method, setMethod] = useState<PaymentMethod>('stripe');
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(false);

  const handlePayment = () => {
    setProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      setProcessing(false);
      setCompleted(true);
      if (onPurchaseComplete) {
        onPurchaseComplete(item.id);
      }
    }, 2000);
  };

  if (completed) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
        <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-md w-full p-8 text-center relative overflow-hidden border border-slate-800">
          <div className="absolute top-0 left-0 w-full h-2 bg-green-500"></div>
          <div className="w-20 h-20 bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Payment Successful!</h2>
          <p className="text-slate-400 mb-8">You have successfully purchased <span className="font-semibold text-slate-200">{item.title}</span>.</p>
          
          <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shadow-lg shadow-indigo-900/30">
            <Download className="w-5 h-5" />
            Download workflow.json
          </button>
          
          <button 
            onClick={onClose}
            className="mt-4 text-sm text-slate-500 hover:text-slate-300 font-medium"
          >
            Close and return to store
          </button>
        </div>
      </div>
    );
  }

  // Styles mapping
  const getMethodStyles = (id: PaymentMethod, isActive: boolean) => {
    if (!isActive) return 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-800 text-slate-400';
    
    switch (id) {
      case 'stripe': return 'border-indigo-500 bg-indigo-900/10 ring-1 ring-indigo-500/20 text-white';
      case 'paypal': return 'border-blue-500 bg-blue-900/10 ring-1 ring-blue-500/20 text-white';
      case 'apple': return 'border-slate-200 bg-slate-800 ring-1 ring-slate-200/20 text-white';
      case 'google': return 'border-gray-400 bg-gray-800 ring-1 ring-gray-400/20 text-white';
      case 'crypto': return 'border-orange-500 bg-orange-900/10 ring-1 ring-orange-500/20 text-white';
      case 'qr': return 'border-emerald-500 bg-emerald-900/10 ring-1 ring-emerald-500/20 text-white';
      default: return '';
    }
  };

  const getIconContainerStyles = (id: PaymentMethod, isActive: boolean) => {
    if (!isActive) return 'bg-slate-800 text-slate-500 group-hover:bg-slate-700 group-hover:text-slate-300';

    switch (id) {
      case 'stripe': return 'bg-indigo-600 text-white';
      case 'paypal': return 'bg-blue-600 text-white';
      case 'apple': return 'bg-white text-black';
      case 'google': return 'bg-white text-gray-800';
      case 'crypto': return 'bg-orange-600 text-white';
      case 'qr': return 'bg-emerald-600 text-white';
      default: return '';
    }
  };

  const getDotColor = (id: PaymentMethod) => {
    switch (id) {
      case 'stripe': return 'bg-indigo-500';
      case 'paypal': return 'bg-blue-500';
      case 'apple': return 'bg-white';
      case 'google': return 'bg-gray-400';
      case 'crypto': return 'bg-orange-500';
      case 'qr': return 'bg-emerald-500';
      default: return 'bg-slate-500';
    }
  };

  const renderMethodButton = (id: PaymentMethod, icon: React.ReactNode, label: string, desc: string) => {
    const isActive = method === id;
    
    return (
      <button 
        onClick={() => setMethod(id)}
        className={`p-3 rounded-xl border flex flex-col items-start gap-1 transition-all text-left relative overflow-hidden group ${getMethodStyles(id, isActive)}`}
      >
        <div className={`p-2 rounded-lg mb-1 transition-colors ${getIconContainerStyles(id, isActive)}`}>
          {icon}
        </div>
        <div>
          <span className="block text-sm font-bold">{label}</span>
          <span className={`block text-[10px] font-medium ${isActive ? 'text-slate-300' : 'text-slate-600'}`}>{desc}</span>
        </div>
        {isActive && (
          <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${getDotColor(id)}`}></div>
        )}
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-slate-950 rounded-2xl shadow-2xl max-w-4xl w-full flex flex-col md:flex-row overflow-hidden animate-scale-in border border-slate-800">
        {/* Left Side: Product Info */}
        <div className="w-full md:w-1/3 bg-slate-900 p-6 border-r border-slate-800 flex flex-col">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Order Summary</h3>
          <div className={`w-full aspect-video ${item.imageColor} rounded-lg mb-4 shadow-inner relative overflow-hidden`}>
             {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
             ) : (
               <div className="absolute inset-0 bg-black/10"></div>
             )}
             <div className="absolute bottom-2 left-3 bg-slate-900/90 backdrop-blur px-2 py-1 rounded text-[10px] font-bold uppercase text-white shadow-sm z-10 border border-slate-700">
               JSON Template
             </div>
          </div>
          <h4 className="font-bold text-white text-lg leading-tight mb-2">{item.title}</h4>
          <p className="text-sm text-slate-400 mb-6">{item.category}</p>
          
          <div className="mt-auto border-t border-slate-800 pt-4 space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Subtotal</span>
              <span className="font-medium text-slate-200">${item.price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Processing Fee</span>
              <span className="font-medium text-slate-200">$0.00</span>
            </div>
            <div className="flex justify-between items-center text-xl font-bold text-white pt-2 border-t border-dashed border-slate-800 mt-2">
              <span>Total</span>
              <span>${item.price.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Right Side: Payment Form */}
        <div className="w-full md:w-2/3 p-6 bg-slate-950 relative flex flex-col">
          <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-slate-900 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500 hover:text-white" />
          </button>

          <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
            Checkout
          </h2>
          <p className="text-sm text-slate-400 mb-6">Select a secure payment method</p>

          {/* Payment Methods Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
            {renderMethodButton('stripe', <CreditCard className="w-5 h-5" />, 'Card', 'Credit/Debit')}
            {renderMethodButton('paypal', <Wallet className="w-5 h-5" />, 'PayPal', 'Digital Wallet')}
            {renderMethodButton('apple', <Smartphone className="w-5 h-5" />, 'Apple Pay', 'FaceID / TouchID')}
            {renderMethodButton('google', <Smartphone className="w-5 h-5" />, 'Google Pay', 'GPay Checkout')}
            {renderMethodButton('crypto', <Bitcoin className="w-5 h-5" />, 'Crypto', 'BTC / ETH')}
            {renderMethodButton('qr', <QrCode className="w-5 h-5" />, 'Transfer', 'QR Code Link')}
          </div>

          {/* Dynamic Payment Content */}
          <div className="flex-1 min-h-[220px]">
            {method === 'stripe' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Card Details</span>
                    <div className="flex gap-1 opacity-60">
                         <div className="w-8 h-5 bg-slate-800 rounded"></div>
                         <div className="w-8 h-5 bg-slate-800 rounded"></div>
                    </div>
                </div>
                <div>
                  <div className="relative">
                    <input type="text" placeholder="0000 0000 0000 0000" className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 font-mono text-sm transition-all text-white placeholder-slate-600" />
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <input type="text" placeholder="MM/YY" className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 font-mono text-sm transition-all text-white placeholder-slate-600" />
                  </div>
                  <div className="flex-1">
                    <input type="text" placeholder="CVC" className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 font-mono text-sm transition-all text-white placeholder-slate-600" />
                  </div>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 justify-center pt-2">
                   <ShieldCheck className="w-3 h-3 text-emerald-500" />
                   Payments are securely processed by Stripe.
                </div>
              </div>
            )}

            {(method === 'paypal' || method === 'apple' || method === 'google') && (
               <div className="flex flex-col items-center justify-center h-full space-y-4 animate-fade-in text-center p-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-2 ${
                    method === 'paypal' ? 'bg-blue-900/20 text-blue-500' :
                    method === 'apple' ? 'bg-white text-black' :
                    'bg-white border border-slate-200 text-slate-700'
                  }`}>
                     {method === 'paypal' ? <Wallet className="w-8 h-8" /> : <Smartphone className="w-8 h-8" />}
                  </div>
                  <div>
                    <h4 className="font-bold text-white">Connect to {method === 'paypal' ? 'PayPal' : method === 'apple' ? 'Apple Pay' : 'Google Pay'}</h4>
                    <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">
                        Securely complete your purchase using your preferred {method === 'paypal' ? 'digital wallet' : 'mobile payment method'}.
                    </p>
                  </div>
                  <button className={`flex items-center gap-2 px-8 py-3 rounded-full font-bold transition-all shadow-lg mt-2 ${
                     method === 'paypal' ? 'bg-[#0070BA] hover:bg-[#005EA6] text-white shadow-blue-500/20' :
                     method === 'apple' ? 'bg-white hover:bg-slate-200 text-black shadow-white/20' :
                     'bg-white hover:bg-gray-100 text-slate-900 shadow-white/20'
                  }`}>
                      <span>Pay with</span> 
                      <span className="font-serif italic font-bold">
                        {method === 'paypal' ? 'PayPal' : method === 'apple' ? 'Apple Pay' : 'GPay'}
                      </span>
                  </button>
               </div>
            )}

            {method === 'crypto' && (
              <div className="bg-black rounded-xl p-5 text-white animate-fade-in relative overflow-hidden border border-slate-800">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="flex justify-between items-center mb-4 relative z-10">
                  <span className="text-sm font-medium text-slate-200">Send Payment</span>
                  <div className="flex gap-2 text-[10px] font-bold">
                    <span className="bg-orange-600 px-2 py-0.5 rounded text-white">BTC</span>
                    <span className="bg-blue-600 px-2 py-0.5 rounded text-white">ETH</span>
                  </div>
                </div>
                <div className="flex gap-4 items-center relative z-10">
                    <div className="bg-white p-2 rounded-lg shrink-0">
                        {/* Mock QR */}
                        <div className="w-20 h-20 bg-[url('https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ExampleCryptoPayment')] bg-cover"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-400 mb-1">Wallet Address (ERC-20)</p>
                        <div className="bg-slate-900 rounded px-2 py-1.5 font-mono text-xs text-orange-200 break-all border border-slate-700 flex items-center gap-2 cursor-pointer hover:bg-slate-800 transition-colors">
                            <span className="truncate">0x71C7656EC7ab88b098defB751B7401B5f6d8976F</span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-2">Send exact amount within 15 mins</p>
                    </div>
                </div>
              </div>
            )}

            {method === 'qr' && (
              <div className="flex flex-col items-center justify-center text-center space-y-4 py-2 animate-fade-in">
                <div className="p-4 bg-white border-2 border-dashed border-emerald-500/50 rounded-xl relative group">
                  <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg"></div>
                  <div className="w-32 h-32 bg-[url('https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ExamplePaymentLink')] bg-cover mix-blend-multiply"></div>
                </div>
                <div>
                    <h5 className="font-bold text-white text-sm">Scan to Pay</h5>
                    <p className="text-xs text-slate-500 mt-1">Use your mobile banking app</p>
                </div>
                <button className="text-xs flex items-center gap-1 text-emerald-400 font-semibold hover:underline">
                    <ExternalLink className="w-3 h-3" /> Copy Payment Link
                </button>
              </div>
            )}
          </div>

          <button 
            onClick={handlePayment} 
            disabled={processing || method === 'paypal' || method === 'apple' || method === 'google'} 
            className={`w-full font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg mt-4
                ${(method === 'paypal' || method === 'apple' || method === 'google')
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed shadow-none' 
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/40 hover:scale-[1.01]'
                }
                ${processing ? 'opacity-70 cursor-wait' : ''}
            `}
          >
            {processing 
              ? <Loader2 className="w-5 h-5 animate-spin" /> 
              : (method === 'paypal' || method === 'apple' || method === 'google') 
                  ? 'Use Button Above' 
                  : `Pay $${item.price.toFixed(2)}`
            }
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;