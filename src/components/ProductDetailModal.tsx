import React, { useState, useEffect } from 'react';
import { 
  X, 
  Package, 
  Clock, 
  CheckCircle2, 
  Check,
  Truck, 
  AlertCircle, 
  Banknote, 
  MapPin, 
  Tag, 
  Palette, 
  Ruler, 
  Factory, 
  Calendar, 
  BarChart3, 
  TrendingUp, 
  Coins, 
  AlertTriangle,
  FileText,
  Edit,
  Trash2,
  Plus,
  Minus,
  Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageCaptureAndCrop } from './ImageCaptureAndCrop';
import { useApp } from '../context/AppContext';

interface ProductDetailProps {
  isOpen: boolean;
  onClose: () => void;
  order?: any;
  product?: any;
}

export const ProductDetailModal: React.FC<ProductDetailProps> = ({ isOpen, onClose, order, product }) => {
  const { updateProduct, deleteProduct, products, categories, isAdmin } = useApp();
  const isOrder = !!order;
  
  // Find live product from context to ensure real-time UI updates
  let liveProduct = product;
  if (!isOrder && product) {
    liveProduct = products.find((p: any) => p.id === product.id) || product;
  }
  const item = order || liveProduct;

  const [isEditing, setIsEditing] = useState(false);
  const [editedProduct, setEditedProduct] = useState<any>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  useEffect(() => {
    if (product) {
      setEditedProduct({ ...product });
    } else {
      setEditedProduct(null);
    }
    setIsEditing(false);
    setIsConfirmingDelete(false);
  }, [product, isOpen]);

  if (!isOpen) return null;
  if (!item) return null;

  const handleSave = () => {
    if (editedProduct) {
      updateProduct(item.id, editedProduct);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    if (product) {
      setEditedProduct({ ...product });
    }
    setIsEditing(false);
  };

  const handleConfirmDelete = () => {
    deleteProduct(item.id);
    setIsConfirmingDelete(false);
    onClose();
  };

  const activeDisplayItem = isEditing ? editedProduct : item;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-slate-50 dark:bg-[#050a11] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-6 bg-white dark:bg-[#0c1522] border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-teal-50 dark:bg-teal-900/20 rounded-xl text-teal-600 dark:text-teal-400">
            {isOrder ? <FileText className="w-6 h-6" /> : <Package className="w-6 h-6" />}
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              {isOrder ? 'Procurement Details' : 'Product Information'}
            </span>
            <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight truncate max-w-[200px] sm:max-w-xs md:max-w-md">
              {activeDisplayItem.productName || activeDisplayItem.name}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={onClose} 
            className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full transition-all active:scale-90"
          >
            <X className="w-8 h-8" />
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-12">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
          
          {/* Visual Profile Hero Badge Column */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className={`p-8 rounded-3xl flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden h-[300px] md:h-[350px] border ${
              isOrder 
                ? item.status === 'delivered' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                  : item.status === 'pending'
                    ? 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400'
                    : 'bg-teal-500/10 border-teal-500/20 text-teal-600 dark:text-teal-400'
                : (activeDisplayItem.quantity === 0)
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400'
                  : (activeDisplayItem.quantity <= activeDisplayItem.minStockLevel)
                    ? 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400'
                    : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
            }`}>
              
              {/* Modern Themed Status Icon or Custom Product Image with color-matching configurations */}
              <div className="relative flex items-center justify-center w-32 h-32 rounded-2xl bg-white dark:bg-[#0c1522] border border-slate-200/50 dark:border-slate-800 shadow-inner overflow-hidden">
                {activeDisplayItem.image ? (
                  <img 
                    src={activeDisplayItem.image} 
                    alt={activeDisplayItem.productName || activeDisplayItem.name} 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <motion.div
                    animate={{ scale: [0.97, 1.03, 0.97] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="flex items-center justify-center"
                  >
                    {isOrder ? (
                      item.status === 'delivered' ? <CheckCircle2 className="w-16 h-16 stroke-[1.5] text-emerald-500" /> :
                      item.status === 'pending' ? <Clock className="w-16 h-16 stroke-[1.5] text-amber-500" /> :
                      item.status === 'shipped' ? <Truck className="w-16 h-16 stroke-[1.5] text-sky-500" /> :
                      <AlertCircle className="w-16 h-16 stroke-[1.5] text-rose-500" />
                    ) : (
                      activeDisplayItem.quantity === 0 ? <AlertCircle className="w-16 h-16 stroke-[1.5] text-rose-500" /> :
                      activeDisplayItem.quantity <= activeDisplayItem.minStockLevel ? <AlertTriangle className="w-16 h-16 stroke-[1.5] text-amber-500" /> :
                      <Package className="w-16 h-16 stroke-[1.5] text-teal-500" />
                    )}
                  </motion.div>
                )}
              </div>

              {/* Status Indicator Title Badge */}
              <div className="mt-8 space-y-2">
                <span className={`px-5 py-2 rounded-full text-xs font-black uppercase tracking-[0.15em] border ${
                  isOrder 
                    ? item.status === 'delivered'
                      ? 'bg-emerald-500 text-white border-transparent shadow-lg shadow-emerald-500/20'
                      : item.status === 'pending'
                        ? 'bg-amber-500 text-white border-transparent shadow-lg shadow-amber-500/20'
                        : 'bg-sky-500 text-white border-transparent shadow-lg shadow-sky-500/20'
                    : (activeDisplayItem.quantity === 0)
                      ? 'bg-rose-500 text-white border-transparent shadow-lg shadow-rose-500/20'
                      : (activeDisplayItem.quantity <= activeDisplayItem.minStockLevel)
                        ? 'bg-amber-500 text-white border-transparent shadow-lg shadow-amber-500/20'
                        : 'bg-emerald-500 text-white border-transparent shadow-lg shadow-emerald-500/20'
                }`}>
                  {isOrder ? (
                    item.status === 'delivered' ? 'DELIVERED (COMPLETED)' :
                    item.status === 'pending' ? 'PENDING (WAITING)' :
                    item.status === 'shipped' ? 'ON THE WAY (SHIPPED)' : item.status
                  ) : (
                    activeDisplayItem.quantity === 0 ? 'EMPTY (OUT OF STOCK)' :
                    activeDisplayItem.quantity <= activeDisplayItem.minStockLevel ? 'LOW STOCK ALERT' : 'AVAILABLE (GOOD STOCK)'
                  )}
                </span>
                
                {/* Secondary identifier */}
                <p className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-widest pt-2">
                  {isOrder ? `Order ID: #${item.id.slice(0, 8).toUpperCase()}` : `Category: ${activeDisplayItem.category}`}
                </p>
              </div>
            </div>

            {/* Let the user always upload/capture/change product image */}
            {!isOrder && (
              <div className="bg-white dark:bg-[#0c1522] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-[0.1em] text-slate-400">
                    {isEditing || item.image ? 'Change Product Image' : 'Add Product Image'}
                  </span>
                  <span className="h-px bg-slate-100 dark:bg-slate-800 flex-grow" />
                </div>
                <ImageCaptureAndCrop 
                  value={isEditing ? editedProduct.image || '' : item.image || ''} 
                  onChange={(base64) => {
                    if (isEditing) {
                      setEditedProduct({ ...editedProduct, image: base64 });
                    } else {
                      updateProduct(item.id, { ...item, image: base64 });
                    }
                  }}
                  label="Product Photo" 
                />
              </div>
            )}
          </div>

          {/* Details & Attributes Grid Column */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Primary editable field for Product Name when in Edit Mode */}
            {!isOrder && isEditing && (
              <div className="bg-white dark:bg-[#0c1522] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">
                  ✨ Product Name / Label
                </label>
                <input 
                  type="text" 
                  value={editedProduct.name || ''} 
                  onChange={(e) => setEditedProduct({ ...editedProduct, name: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-base font-black outline-none focus:ring-1 focus:ring-teal-500 dark:text-white"
                />
              </div>
            )}

            {/* Primary Numbers Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Numeric Indicator: Quantity / Throughput */}
              <div className="bg-white dark:bg-[#0c1522] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex items-center gap-6 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-500 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <BarChart3 className="w-8 h-8" />
                </div>
                <div className="flex-grow">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">
                    {isOrder ? 'Order Quantity' : 'Stock Quantity'}
                  </label>
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        value={editedProduct.quantity || ''} 
                        onChange={(e) => setEditedProduct({ ...editedProduct, quantity: e.target.value === '' ? 0 : Number(e.target.value) })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-lg font-black outline-none focus:ring-1 focus:ring-indigo-500 dark:text-white"
                      />
                      <input 
                        type="text" 
                        placeholder="unit"
                        value={editedProduct.unit || ''} 
                        onChange={(e) => setEditedProduct({ ...editedProduct, unit: e.target.value })}
                        className="w-16 px-2 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-black outline-none focus:ring-1 focus:ring-indigo-500 dark:text-white uppercase"
                      />
                    </div>
                  ) : (
                    <p className="text-3xl font-black text-slate-900 dark:text-white leading-tight">
                      {item.quantity} <span className="text-base font-bold text-slate-400 uppercase">{item.unit || 'Units'}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Economic Indicator: Selling Price or Total Budget */}
              <div className="bg-white dark:bg-[#0c1522] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex items-center gap-6 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Coins className="w-8 h-8" />
                </div>
                <div className="flex-grow">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">
                    {isOrder ? 'Total Budget Value' : 'Selling Price'}
                  </label>
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-400">SHS</span>
                      <input 
                        type="number" 
                        value={editedProduct.price || ''} 
                        onChange={(e) => setEditedProduct({ ...editedProduct, price: e.target.value === '' ? 0 : Number(e.target.value) })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-lg font-black outline-none focus:ring-1 focus:ring-emerald-500 dark:text-white"
                      />
                    </div>
                  ) : (
                    <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                      <span className="text-xs font-bold text-slate-400 dark:text-slate-500 mr-1">SHS</span>
                      {(isOrder ? item.totalPrice || (item.price * item.quantity) : item.price).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>

            </div>

            {/* Information Grid Cards */}
            <div className="bg-white dark:bg-[#0c1522] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-6">
              <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-3">
                Full Details Sheet
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* 1. Category */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 rounded-xl shrink-0">
                    <Tag className="w-5 h-5" />
                  </div>
                  <div className="flex-grow">
                    <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Section Group</span>
                    {isEditing ? (
                      <select 
                        value={editedProduct.category || ''}
                        onChange={(e) => setEditedProduct({ ...editedProduct, category: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold/80 outline-none focus:ring-1 focus:ring-teal-500 dark:text-white appearance-none"
                      >
                        {categories.map((c: string) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">
                        {item.category || 'General Logistical Row'}
                      </span>
                    )}
                  </div>
                </div>

                {/* 2. Shelf / Location */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 rounded-xl shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="flex-grow">
                    <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Shelf Location</span>
                    {isEditing ? (
                      <input 
                        type="text" 
                        value={editedProduct.shelfLocation || ''}
                        onChange={(e) => setEditedProduct({ ...editedProduct, shelfLocation: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold/80 outline-none focus:ring-1 focus:ring-teal-500 dark:text-white"
                      />
                    ) : (
                      <span className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">
                        {item.shelfLocation || item.location || 'Direct Delivery / Floor Stage'}
                      </span>
                    )}
                  </div>
                </div>

                {/* 3. Supplier / Contact */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 rounded-xl shrink-0">
                    <Factory className="w-5 h-5" />
                  </div>
                  <div className="flex-grow">
                    <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Supplier/Origin</span>
                    {isEditing ? (
                      <input 
                        type="text" 
                        value={editedProduct.supplier || ''}
                        onChange={(e) => setEditedProduct({ ...editedProduct, supplier: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold/80 outline-none focus:ring-1 focus:ring-teal-500 dark:text-white"
                      />
                    ) : (
                      <span className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">
                        {item.supplier || item.customer || 'Standard Supply Partner'}
                      </span>
                    )}
                  </div>
                </div>

                {/* 4. Expiry Date */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 rounded-xl shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="flex-grow">
                    <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Best Before Date</span>
                    {isEditing ? (
                      <input 
                        type="date" 
                        value={editedProduct.expiryDate || ''}
                        onChange={(e) => setEditedProduct({ ...editedProduct, expiryDate: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold/80 outline-none focus:ring-1 focus:ring-teal-500 dark:text-white"
                      />
                    ) : (
                      <span className={`text-sm font-black tracking-tight ${
                        (item.expiryDate || item.date) ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'
                      }`}>
                        {item.expiryDate || item.date || 'No Limit Date Stamp'}
                      </span>
                    )}
                  </div>
                </div>

                {/* 5. Buying Cost (only visible to owner/managers on product check) */}
                {!isOrder && (
                  <div className="flex items-start gap-4 border-t border-slate-50 dark:border-slate-800/50 pt-4 sm:pt-0 sm:border-t-0">
                    <div className="p-3 bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 rounded-xl shrink-0">
                      <Banknote className="w-5 h-5" />
                    </div>
                    <div className="flex-grow">
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Buying Cost Price</span>
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-400">SHS</span>
                          <input 
                            type="number" 
                            value={editedProduct.costPrice || ''}
                            onChange={(e) => setEditedProduct({ ...editedProduct, costPrice: e.target.value === '' ? 0 : Number(e.target.value) })}
                            className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-black outline-none focus:ring-1 focus:ring-teal-500 dark:text-white"
                          />
                        </div>
                      ) : (
                        <span className="text-sm font-black text-teal-600 dark:text-emerald-400">
                          SHS {item.costPrice ? item.costPrice.toLocaleString() : '0'}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* 6. Product Attributes */}
                {!isOrder && (isEditing || item.color || item.size) && (
                  <div className="flex items-start gap-4 pt-4 sm:pt-0">
                    <div className="p-3 bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 rounded-xl shrink-0">
                      <Palette className="w-5 h-5" />
                    </div>
                    <div className="flex-grow">
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Variant Styles</span>
                      {isEditing ? (
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="Color"
                            value={editedProduct.color || ''}
                            onChange={(e) => setEditedProduct({ ...editedProduct, color: e.target.value })}
                            className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold outline-none focus:ring-1 focus:ring-teal-500 dark:text-white"
                          />
                          <input 
                            type="text" 
                            placeholder="Size"
                            value={editedProduct.size || ''}
                            onChange={(e) => setEditedProduct({ ...editedProduct, size: e.target.value })}
                            className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold outline-none focus:ring-1 focus:ring-teal-500 dark:text-white"
                          />
                        </div>
                      ) : (
                        <span className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">
                          {item.color || 'No Colour'} / {item.size || 'No Size'}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* 7. Low warning Alert Level */}
                {!isOrder && isEditing && (
                  <div className="flex items-start gap-4 pt-4 border-t border-slate-50 dark:border-slate-800/50">
                    <div className="p-3 bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 rounded-xl shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div className="flex-grow">
                      <span className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Low stock Alert Min</span>
                      <input 
                        type="number" 
                        value={editedProduct.minStockLevel || ''}
                        onChange={(e) => setEditedProduct({ ...editedProduct, minStockLevel: e.target.value === '' ? 0 : Number(e.target.value) })}
                        className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-black outline-none focus:ring-1 focus:ring-teal-500 dark:text-white"
                      />
                    </div>
                  </div>
                )}

              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Product Action Footer Bar */}
      {!isOrder && (
        <div className="bg-white dark:bg-[#0c1522] border-t border-slate-200 dark:border-slate-800 p-4 shrink-0 flex flex-wrap justify-between items-center gap-4 z-10 shadow-lg">
          {/* Quick stock adjustments */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-2">Stock Actions:</span>
            <button 
              onClick={() => {
                const currentQty = isEditing ? (editedProduct?.quantity ?? 0) : (item.quantity ?? 0);
                const newQty = currentQty + 10;
                if (isEditing) {
                  setEditedProduct({ ...editedProduct, quantity: newQty });
                } else {
                  updateProduct(item.id, { ...item, quantity: newQty });
                }
              }}
              title="Add 10 more to stock"
              className="px-3 py-2.5 bg-teal-50 hover:bg-teal-100 dark:bg-teal-900/15 dark:hover:bg-teal-900/30 text-teal-655 dark:text-teal-400 rounded-xl text-xs font-black uppercase flex items-center gap-1.5 tracking-wider transition-all active:scale-95 border border-teal-100 dark:border-teal-900/50"
            >
              <Plus className="w-3.5 h-3.5" /> 10 Stock
            </button>
            <button 
              onClick={() => {
                const currentQty = isEditing ? (editedProduct?.quantity ?? 0) : (item.quantity ?? 0);
                const newQty = Math.max(0, currentQty - 1);
                if (isEditing) {
                  setEditedProduct({ ...editedProduct, quantity: newQty });
                } else {
                  updateProduct(item.id, { ...item, quantity: newQty });
                }
              }}
              title="Quickly sell/reduce 1 unit of stock"
              className="px-3 py-2.5 bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/15 dark:hover:bg-amber-900/30 text-amber-655 dark:text-amber-400 rounded-xl text-xs font-black uppercase flex items-center gap-1.5 tracking-wider transition-all active:scale-95 border border-amber-100 dark:border-amber-900/50"
            >
              <Minus className="w-3.5 h-3.5" /> 1 Stock
            </button>
          </div>

          {/* Edit/Delete actions aligned to theme colors */}
          <div className="flex items-center gap-3 md:ml-auto">
            {isAdmin && (
              <>
                {isEditing ? (
                  <>
                    <button 
                      onClick={handleSave} 
                      className="px-5 py-2.5 bg-emerald-650 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 shadow-md flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4" /> Save
                    </button>
                    <button 
                      onClick={handleCancel} 
                      className="px-4 py-2.5 bg-slate-500 hover:bg-slate-600 text-white dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 border border-slate-200 dark:border-slate-700"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      onClick={() => setIsEditing(true)} 
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 shadow-md flex items-center gap-1.5"
                    >
                      <Edit className="w-4 h-4" /> Edit Product
                    </button>
                    <button 
                      onClick={() => setIsConfirmingDelete(true)} 
                      className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 shadow-md flex items-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" /> Delete Product
                    </button>
                  </>
                )}
              </>
            )}
            <button
              onClick={() => {
                const shareText = `Checkout product: ${item.name || item.productName}. Price: SHS ${item.price.toLocaleString()}. Stock: ${item.quantity} ${item.unit || 'units'}.`;
                if (navigator.share) {
                   navigator.share({
                     title: item.name || item.productName,
                     text: shareText,
                   }).catch(error => {
                     const err = error as any;
                     const isCancellation = 
                       err?.name === 'AbortError' || 
                       err?.message?.toLowerCase().includes('cancel') ||
                       err?.message?.toLowerCase().includes('abort');
                     if (!isCancellation) {
                       console.error('Share failed:', error);
                     }
                   });
                } else {
                  navigator.clipboard.writeText(shareText);
                  alert("Product details copied to clipboard!");
                }
              }}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition-all active:scale-95 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
              title="Share product details"
            >
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Overlay */}
      <AnimatePresence>
        {isConfirmingDelete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden p-6 text-center"
            >
              <div className="w-12 h-12 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">Delete Product?</h3>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-6">
                Are you sure you want to delete <span className="font-bold text-slate-700 dark:text-slate-200">"{item.name}"</span>? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setIsConfirmingDelete(false)}
                  className="flex-1 py-3 text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 rounded-xl uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleConfirmDelete}
                  className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition shadow-lg active:scale-95"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
