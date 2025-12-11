import React, { useEffect, useState } from 'react';
import { Search, ShoppingCart, Filter, Star, Zap, TrendingUp, ChevronDown, Check, Wand2, Loader2, Eye } from 'lucide-react';
import { getMarketplaceItems } from '../services/n8nService';
import { generateItemImage } from '../services/geminiService';
import { MarketplaceItem, Review } from '../types';
import PaymentModal from './PaymentModal';
import ItemDetailsModal from './ItemDetailsModal';

const Marketplace: React.FC = () => {
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Modals state
  const [paymentItem, setPaymentItem] = useState<MarketplaceItem | null>(null);
  const [detailsItem, setDetailsItem] = useState<MarketplaceItem | null>(null);
  
  const [sortOption, setSortOption] = useState('newest');
  const [cart, setCart] = useState<string[]>([]);
  const [generatingImages, setGeneratingImages] = useState<Record<string, boolean>>({});
  
  // Track purchased items to enable review functionality
  const [purchasedItems, setPurchasedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Initial load
    getMarketplaceItems(1, 40).then(({ items, total }) => {
      setItems(items);
      setTotalItems(total);
      setLoading(false);
      
      // Auto-generate images for the first 3 items as a demo
      const itemsToGenerate = items.slice(0, 3);
      itemsToGenerate.forEach(item => {
        handleGenerateImage(item);
      });
    });
  }, []);

  const handleGenerateImage = async (item: MarketplaceItem) => {
    if (item.imageUrl || generatingImages[item.id]) return;

    setGeneratingImages(prev => ({ ...prev, [item.id]: true }));
    
    const imageUrl = await generateItemImage(item);
    
    if (imageUrl) {
      setItems(currentItems => 
        currentItems.map(i => i.id === item.id ? { ...i, imageUrl } : i)
      );
    }
    
    setGeneratingImages(prev => ({ ...prev, [item.id]: false }));
  };

  const addToCart = (e: React.MouseEvent, itemId: string) => {
    e.stopPropagation();
    if (!cart.includes(itemId)) {
      setCart([...cart, itemId]);
    }
  };

  const handlePurchaseComplete = (itemId: string) => {
    setPurchasedItems(prev => new Set(prev).add(itemId));
    // Also remove from cart if present
    setCart(prev => prev.filter(id => id !== itemId));
  };

  const handleAddReview = (itemId: string, comment: string, rating: number) => {
    setItems(currentItems => currentItems.map(item => {
      if (item.id === itemId) {
        const newReview: Review = {
          id: `rev-new-${Date.now()}`,
          user: 'You',
          rating: rating,
          comment: comment,
          date: new Date().toISOString().split('T')[0]
        };
        const updatedReviews = [...item.reviews, newReview];
        const newAvgRating = updatedReviews.reduce((acc, curr) => acc + curr.rating, 0) / updatedReviews.length;
        
        return {
          ...item,
          reviews: updatedReviews,
          rating: Number(newAvgRating.toFixed(1))
        };
      }
      return item;
    }));
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) || item.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    switch (sortOption) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'price_asc':
        return a.price - b.price;
      case 'price_desc':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'sales':
        return b.sales - a.sales;
      default:
        return 0;
    }
  });

  const categories = ['All', 'Marketing', 'Finance', 'DevOps', 'Social Media', 'E-commerce'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Workflow Marketplace</h1>
          <p className="text-indigo-200 mb-8 max-w-xl">
            Access over 1,000+ premium N8N automation templates verified by experts. 
            Download instantly and scale your operations.
          </p>

          <div className="flex flex-col xl:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-300" />
              <input 
                type="text" 
                placeholder="Search specifically for 'CRM' or 'Scraper'..." 
                className="w-full pl-12 pr-4 py-4 bg-slate-950/50 border border-indigo-500/30 backdrop-blur-md rounded-2xl text-white placeholder-indigo-300/50 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <div className="flex gap-3 overflow-x-auto pb-2 xl:pb-0 scrollbar-hide items-center">
               {/* Sort Dropdown */}
               <div className="relative shrink-0 min-w-[180px]">
                 <select
                   value={sortOption}
                   onChange={(e) => setSortOption(e.target.value)}
                   className="w-full appearance-none pl-10 pr-10 py-4 bg-slate-950/50 border border-indigo-500/30 backdrop-blur-md rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50 cursor-pointer font-medium text-sm"
                 >
                   <option value="newest" className="text-slate-900 bg-slate-200">Recently Added</option>
                   <option value="sales" className="text-slate-900 bg-slate-200">Best Sellers</option>
                   <option value="rating" className="text-slate-900 bg-slate-200">Top Rated</option>
                   <option value="price_asc" className="text-slate-900 bg-slate-200">Price: Low to High</option>
                   <option value="price_desc" className="text-slate-900 bg-slate-200">Price: High to Low</option>
                 </select>
                 <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-300 pointer-events-none" />
                 <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-300 pointer-events-none" />
               </div>

               <div className="h-8 w-px bg-white/10 mx-2 hidden xl:block"></div>

               {/* Categories */}
               {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-3 rounded-xl text-sm font-medium whitespace-nowrap transition-all shrink-0 ${
                      selectedCategory === cat 
                      ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/40' 
                      : 'bg-slate-800/50 hover:bg-slate-800 text-indigo-100 border border-indigo-500/20'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="flex gap-6 overflow-x-auto pb-2">
         <div className="flex items-center gap-2 text-sm font-medium text-slate-400">
            <span className="bg-emerald-900/30 p-1 rounded text-emerald-400 border border-emerald-900/50"><TrendingUp size={16}/></span>
            <span>128 new items this week</span>
         </div>
         <div className="flex items-center gap-2 text-sm font-medium text-slate-400">
            <span className="bg-blue-900/30 p-1 rounded text-blue-400 border border-blue-900/50"><Zap size={16}/></span>
            <span>50k+ downloads</span>
         </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedItems.map(item => {
            const inCart = cart.includes(item.id);
            const isGenerating = generatingImages[item.id];
            
            return (
              <div 
                key={item.id} 
                onClick={() => setDetailsItem(item)}
                className="bg-slate-900 rounded-2xl border border-slate-800 hover:border-orange-500/50 shadow-lg hover:shadow-2xl hover:shadow-orange-900/10 hover:-translate-y-1 transition-all duration-300 flex flex-col h-full group cursor-pointer"
              >
                <div className={`h-32 relative rounded-t-2xl overflow-hidden group-hover:shadow-inner ${!item.imageUrl ? item.imageColor : 'bg-slate-800'}`}>
                  {item.imageUrl ? (
                    <img 
                      src={item.imageUrl} 
                      alt={item.title} 
                      className="w-full h-full object-cover animate-fade-in hover:scale-110 transition-transform duration-700" 
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
                       {/* Generation Button - Always visible for missing images */}
                       <button 
                         onClick={(e) => {
                           e.stopPropagation();
                           handleGenerateImage(item);
                         }}
                         disabled={isGenerating}
                         className={`
                            flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg transition-all
                            ${isGenerating 
                                ? 'bg-slate-900/90 text-indigo-300 cursor-wait' 
                                : 'bg-slate-900/90 text-indigo-300 hover:bg-white hover:text-indigo-600 hover:scale-105'
                            }
                         `}
                         title="Generate AI Preview Image"
                       >
                         {isGenerating ? (
                           <>
                             <Loader2 className="w-3 h-3 animate-spin" />
                             <span>Generating...</span>
                           </>
                         ) : (
                           <>
                             <Wand2 className="w-3 h-3" />
                             <span>Generate Preview</span>
                           </>
                         )}
                       </button>
                    </div>
                  )}
                  
                  {/* Category Badge */}
                  <div className="absolute bottom-3 left-4 z-10 pointer-events-none">
                    <span className="bg-slate-900/90 backdrop-blur-sm px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-slate-200 shadow-sm border border-slate-700">
                      {item.category}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-slate-200 line-clamp-2 leading-tight group-hover:text-indigo-400 transition-colors">{item.title}</h3>
                    <div className="flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-900/30 px-1.5 py-0.5 rounded border border-amber-900/50">
                      <Star className="w-3 h-3 fill-current" /> {item.rating}
                    </div>
                  </div>
                  <p className="text-sm text-slate-400 line-clamp-3 mb-4">{item.description}</p>
                  
                  <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-800 gap-3">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-500 font-medium">Price</span>
                      <span className="text-lg font-bold text-white">${item.price}</span>
                    </div>
                    <div className="flex gap-2 items-center">
                      <button 
                          onClick={(e) => addToCart(e, item.id)}
                          className={`p-2.5 rounded-xl transition-all border ${
                            inCart 
                            ? 'bg-green-900/30 text-green-400 border-green-900/50' 
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border-slate-700'
                          }`}
                          title={inCart ? "In Cart" : "Add to Cart"}
                      >
                          {inCart ? <Check className="w-5 h-5" /> : <ShoppingCart className="w-5 h-5" />}
                      </button>
                      <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setPaymentItem(item);
                          }}
                          className="flex items-center gap-2 bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500 text-white px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-orange-900/40 hover:shadow-orange-500/30 text-xs font-bold uppercase tracking-wide transform active:scale-95 group-hover:scale-105 min-w-[110px] justify-center"
                      >
                          <Zap className="w-4 h-4 fill-current" />
                          <span>Buy Now</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Mock */}
      {!loading && (
        <div className="flex justify-center mt-8">
           <button className="px-6 py-2 bg-slate-900 border border-slate-800 rounded-full text-slate-400 text-sm font-medium hover:bg-slate-800 transition-colors">
              Load More (Showing {sortedItems.length} of {totalItems})
           </button>
        </div>
      )}

      {/* Payment Modal */}
      {paymentItem && (
        <PaymentModal 
          item={paymentItem} 
          onClose={() => setPaymentItem(null)} 
          onPurchaseComplete={handlePurchaseComplete}
        />
      )}

      {/* Item Details Modal */}
      {detailsItem && (
        <ItemDetailsModal
          item={detailsItem}
          isPurchased={purchasedItems.has(detailsItem.id)}
          onClose={() => setDetailsItem(null)}
          onAddToCart={() => {
            if (!cart.includes(detailsItem.id)) setCart([...cart, detailsItem.id]);
          }}
          onBuyNow={() => {
            setDetailsItem(null);
            setPaymentItem(detailsItem);
          }}
          onAddReview={(comment, rating) => handleAddReview(detailsItem.id, comment, rating)}
        />
      )}
    </div>
  );
};

export default Marketplace;