import React, { useState } from 'react';
import { X, Star, ShoppingCart, Zap, Download, User, MessageSquare } from 'lucide-react';
import { MarketplaceItem } from '../types';

interface ItemDetailsModalProps {
  item: MarketplaceItem;
  isPurchased: boolean;
  onClose: () => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onAddReview: (comment: string, rating: number) => void;
}

const ItemDetailsModal: React.FC<ItemDetailsModalProps> = ({ 
  item, 
  isPurchased, 
  onClose, 
  onAddToCart, 
  onBuyNow,
  onAddReview
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews'>('overview');
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    setSubmittingReview(true);
    setTimeout(() => {
      onAddReview(newComment, newRating);
      setNewComment('');
      setSubmittingReview(false);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-slate-950 rounded-2xl shadow-2xl max-w-5xl w-full h-[90vh] flex flex-col md:flex-row overflow-hidden animate-scale-in relative border border-slate-800">
        <button onClick={onClose} className="absolute top-4 right-4 z-20 p-2 bg-slate-900/50 backdrop-blur rounded-full hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5 text-slate-400 hover:text-white" />
        </button>

        {/* Left Side: Visuals & Actions */}
        <div className="w-full md:w-1/3 bg-slate-900 border-r border-slate-800 flex flex-col p-6 h-full overflow-y-auto">
           <div className={`w-full aspect-square ${item.imageColor} rounded-xl mb-6 shadow-lg relative overflow-hidden group`}>
             {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
             ) : (
               <div className="absolute inset-0 bg-black/20 flex items-center justify-center text-slate-400">
                  <Zap className="w-12 h-12 opacity-50" />
               </div>
             )}
           </div>

           <div className="mb-6">
              <h1 className="text-2xl font-bold text-white leading-tight mb-2">{item.title}</h1>
              <div className="flex items-center gap-2 mb-4">
                 <span className="bg-slate-800 text-slate-300 px-2 py-1 rounded text-xs font-bold uppercase border border-slate-700">{item.category}</span>
                 <div className="flex items-center gap-1 text-amber-500 text-sm font-semibold">
                    <Star className="w-4 h-4 fill-current" />
                    <span>{item.rating}</span>
                    <span className="text-slate-500 font-normal">({item.reviews.length} reviews)</span>
                 </div>
              </div>
              <div className="text-3xl font-bold text-white">${item.price.toFixed(2)}</div>
           </div>

           <div className="mt-auto space-y-3">
              {isPurchased ? (
                 <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-900/20">
                    <Download className="w-5 h-5" />
                    Download JSON
                 </button>
              ) : (
                <>
                  <button 
                     onClick={onBuyNow}
                     className="w-full bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-900/30"
                  >
                     <Zap className="w-5 h-5 fill-current" />
                     Buy Now
                  </button>
                  <button 
                     onClick={onAddToCart}
                     className="w-full bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
                  >
                     <ShoppingCart className="w-5 h-5" />
                     Add to Cart
                  </button>
                </>
              )}
           </div>
        </div>

        {/* Right Side: Content */}
        <div className="w-full md:w-2/3 flex flex-col h-full bg-slate-950">
           <div className="flex items-center border-b border-slate-800">
              <button 
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'overview' ? 'border-orange-500 text-orange-500' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
              >
                Overview
              </button>
              <button 
                onClick={() => setActiveTab('reviews')}
                className={`px-6 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === 'reviews' ? 'border-orange-500 text-orange-500' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
              >
                Reviews ({item.reviews.length})
              </button>
           </div>

           <div className="flex-1 overflow-y-auto p-8">
              {activeTab === 'overview' ? (
                 <div className="prose prose-invert prose-slate max-w-none">
                    <h3 className="text-lg font-bold text-white mb-4">Description</h3>
                    <p className="text-slate-400 leading-relaxed mb-6">{item.description}</p>
                    
                    <h4 className="text-md font-bold text-white mb-3">Key Features</h4>
                    <ul className="space-y-2 mb-6 text-slate-400">
                       <li className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2"></div>
                          <span>Automated error handling and retries</span>
                       </li>
                       <li className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2"></div>
                          <span>Easy configuration via standard JSON format</span>
                       </li>
                       <li className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2"></div>
                          <span>Optimized for high-volume execution</span>
                       </li>
                    </ul>

                    <h4 className="text-md font-bold text-white mb-3">Technical Requirements</h4>
                    <div className="bg-slate-900 rounded-lg p-4 text-sm text-slate-400 font-mono border border-slate-800">
                       n8n version: 1.0+<br/>
                       Nodes used: HTTP Request, Function, Set, Merge
                    </div>
                 </div>
              ) : (
                 <div className="space-y-8">
                    {/* Review Stats */}
                    <div className="flex items-center gap-6 bg-slate-900 p-6 rounded-xl border border-slate-800">
                       <div className="text-center">
                          <div className="text-4xl font-bold text-white">{item.rating}</div>
                          <div className="flex text-amber-500 justify-center my-1">
                             {[1,2,3,4,5].map(star => (
                                <Star key={star} className={`w-4 h-4 ${star <= Math.round(item.rating) ? 'fill-current' : 'text-slate-700'}`} />
                             ))}
                          </div>
                          <div className="text-xs text-slate-500">{item.reviews.length} reviews</div>
                       </div>
                       <div className="flex-1 h-24 border-l border-slate-800 pl-6 flex flex-col justify-center gap-1">
                          {[5,4,3,2,1].map(star => {
                             const count = item.reviews.filter(r => Math.round(r.rating) === star).length;
                             const percent = item.reviews.length > 0 ? (count / item.reviews.length) * 100 : 0;
                             return (
                                <div key={star} className="flex items-center gap-2 text-xs">
                                   <span className="w-3 text-slate-400">{star}</span>
                                   <Star className="w-3 h-3 text-slate-600" />
                                   <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                      <div className="h-full bg-amber-500" style={{ width: `${percent}%` }}></div>
                                   </div>
                                   <span className="w-6 text-right text-slate-500">{percent.toFixed(0)}%</span>
                                </div>
                             )
                          })}
                       </div>
                    </div>

                    {/* Write Review Form */}
                    {isPurchased && (
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
                        <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                           <MessageSquare className="w-4 h-4 text-indigo-500" />
                           Write a Review
                        </h4>
                        <form onSubmit={handleSubmitReview}>
                           <div className="mb-4">
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Rating</label>
                              <div className="flex gap-1">
                                 {[1,2,3,4,5].map(star => (
                                    <button 
                                      type="button" 
                                      key={star} 
                                      onClick={() => setNewRating(star)}
                                      className={`p-1 hover:scale-110 transition-transform ${star <= newRating ? 'text-amber-400' : 'text-slate-700'}`}
                                    >
                                       <Star className={`w-6 h-6 ${star <= newRating ? 'fill-current' : ''}`} />
                                    </button>
                                 ))}
                              </div>
                           </div>
                           <div className="mb-4">
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Review</label>
                              <textarea 
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-white placeholder-slate-500"
                                rows={3}
                                placeholder="Share your experience with this workflow..."
                              ></textarea>
                           </div>
                           <button 
                             type="submit" 
                             disabled={submittingReview || !newComment.trim()}
                             className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-500 transition-colors disabled:opacity-50"
                           >
                              {submittingReview ? 'Submitting...' : 'Post Review'}
                           </button>
                        </form>
                      </div>
                    )}

                    {/* Reviews List */}
                    <div className="space-y-4">
                       {item.reviews.length === 0 ? (
                          <div className="text-center py-8 text-slate-500">No reviews yet.</div>
                       ) : (
                          [...item.reviews].reverse().map(review => (
                             <div key={review.id} className="border-b border-slate-800 last:border-0 pb-4 last:pb-0">
                                <div className="flex items-center justify-between mb-2">
                                   <div className="flex items-center gap-2">
                                      <div className="w-8 h-8 rounded-full bg-indigo-900/30 text-indigo-400 flex items-center justify-center text-xs font-bold border border-indigo-500/20">
                                         {review.user.substring(0, 2).toUpperCase()}
                                      </div>
                                      <div>
                                         <div className="text-sm font-bold text-slate-200">{review.user}</div>
                                         <div className="text-[10px] text-slate-500">{review.date}</div>
                                      </div>
                                   </div>
                                   <div className="flex text-amber-500">
                                      {[1,2,3,4,5].map(star => (
                                         <Star key={star} className={`w-3 h-3 ${star <= review.rating ? 'fill-current' : 'text-slate-800'}`} />
                                      ))}
                                   </div>
                                </div>
                                <p className="text-sm text-slate-400 pl-10">{review.comment}</p>
                             </div>
                          ))
                       )}
                    </div>
                 </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailsModal;