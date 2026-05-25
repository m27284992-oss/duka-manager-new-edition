import React, { useState, useRef } from 'react';
import { useApp, Product } from '../context/AppContext';
import { 
  Upload, 
  FileText, 
  Clipboard, 
  Check, 
  AlertCircle, 
  ChevronRight, 
  Trash2, 
  X, 
  Database, 
  RefreshCw, 
  HelpCircle,
  TrendingDown,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DataImporterProps {
  isOpen: boolean;
  onClose: () => void;
}

// Columns standard product properties can map to
interface ColumnMapping {
  [colIndex: number]: string; // Maps table column index to Product model property name
}

const PRODUCT_FIELDS = [
  { key: 'name', label: 'Product Name *', required: true, type: 'string' },
  { key: 'price', label: 'Selling Price (SHS)', required: false, type: 'number' },
  { key: 'costPrice', label: 'Cost Price (SHS)', required: false, type: 'number' },
  { key: 'quantity', label: 'Initial Stock / Qty', required: false, type: 'number' },
  { key: 'category', label: 'Category', required: false, type: 'string' },
  { key: 'sku', label: 'SKU Code', required: false, type: 'string' },
  { key: 'barcode', label: 'Barcode', required: false, type: 'string' },
  { key: 'unit', label: 'Unit (e.g. pcs, kgs)', required: false, type: 'string' },
  { key: 'minStockLevel', label: 'Min Stock Warning Level', required: false, type: 'number' },
  { key: 'supplier', label: 'Supplier Name', required: false, type: 'string' },
  { key: 'shelfLocation', label: 'Shelf Location', required: false, type: 'string' }
];

export const DataImporter: React.FC<DataImporterProps> = ({ isOpen, onClose }) => {
  const { addProduct, categories, addCategory } = useApp();
  
  // Importer Steps: 'source' | 'mapping' | 'preview' | 'importing' | 'complete'
  const [step, setStep] = useState<'source' | 'mapping' | 'preview' | 'importing' | 'complete'>('source');
  const [importSource, setImportSource] = useState<'csv' | 'paste'>('csv');
  
  // Data States
  const [rawText, setRawText] = useState('');
  const [parsedRows, setParsedRows] = useState<string[][]>([]);
  const [hasHeaders, setHasHeaders] = useState(true);
  const [columnMappings, setColumnMappings] = useState<ColumnMapping>({});
  
  // Config States
  const [defaultCategory, setDefaultCategory] = useState(categories[0] || 'General');
  const [newCatInput, setNewCatInput] = useState('');
  const [showAddNewCategory, setShowAddNewCategory] = useState(false);
  
  // Table Rows to Preview/Edit
  const [draftProducts, setDraftProducts] = useState<Partial<Product>[]>([]);
  const [selectedDelimiter, setSelectedDelimiter] = useState<string>('auto');
  
  // Final Import Stats
  const [importProgress, setImportProgress] = useState(0);
  const [importStats, setImportStats] = useState({ success: 0, failed: 0, total: 0 });
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Custom premium safe CSV helper that parses quotation boundaries correctly
  const parseCSVLine = (line: string, delimiter = ','): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if ((char === '"' || char === "'") && (i === 0 || line[i - 1] !== '\\')) {
        inQuotes = !inQuotes;
      } else if (char === delimiter && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    
    // Clean surrounding quotation boundaries
    return result.map(val => val.replace(/^["']|["']$/g, '').trim());
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target && typeof event.target.result === 'string') {
        setRawText(event.target.result);
        processRawText(event.target.result);
      }
    };
    reader.readAsText(file);
  };

  const detectDelimiter = (text: string): string => {
    if (selectedDelimiter !== 'auto') return selectedDelimiter;
    
    // Scan first 5 lines to find the occurrences of potential delimiters
    const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0).slice(0, 5);
    if (lines.length === 0) return ',';
    
    let tabCount = 0;
    let semicolonCount = 0;
    let commaCount = 0;
    
    lines.forEach(line => {
      tabCount += (line.match(/\t/g) || []).length;
      semicolonCount += (line.match(/;/g) || []).length;
      commaCount += (line.match(/,/g) || []).length;
    });
    
    if (tabCount > semicolonCount && tabCount > commaCount) return '\t';
    if (semicolonCount > tabCount && semicolonCount > commaCount) return ';';
    return ',';
  };

  const processRawText = (text: string) => {
    const delimiter = detectDelimiter(text);
    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);
    
    const parsed = lines.map(line => parseCSVLine(line, delimiter));
    if (parsed.length === 0) return;
    
    setParsedRows(parsed);
    
    // Auto map columns based on simple header label queries
    const newMappings: ColumnMapping = {};
    const firstRow = parsed[0];
    
    firstRow.forEach((col, idx) => {
      const cleanHeader = col.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (cleanHeader.includes('name') || cleanHeader.includes('item') || cleanHeader.includes('title') || cleanHeader.includes('desc')) {
        newMappings[idx] = 'name';
      } else if (cleanHeader.includes('selling') || cleanHeader.includes('price') || cleanHeader.includes('rate') || cleanHeader.includes('val')) {
        newMappings[idx] = 'price';
      } else if (cleanHeader.includes('cost') || cleanHeader.includes('buying') || cleanHeader.includes('purchase')) {
        newMappings[idx] = 'costPrice';
      } else if (cleanHeader.includes('qty') || cleanHeader.includes('quantity') || cleanHeader.includes('stock') || cleanHeader.includes('count') || cleanHeader.includes('initial')) {
        newMappings[idx] = 'quantity';
      } else if (cleanHeader.includes('category') || cleanHeader.includes('cat')) {
        newMappings[idx] = 'category';
      } else if (cleanHeader.includes('sku') || cleanHeader.includes('code')) {
        newMappings[idx] = 'sku';
      } else if (cleanHeader.includes('barcode') || cleanHeader.includes('upc')) {
        newMappings[idx] = 'barcode';
      } else if (cleanHeader.includes('unit')) {
        newMappings[idx] = 'unit';
      } else if (cleanHeader.includes('min') || cleanHeader.includes('warn') || cleanHeader.includes('limit')) {
        newMappings[idx] = 'minStockLevel';
      } else if (cleanHeader.includes('supplier') || cleanHeader.includes('vendor')) {
        newMappings[idx] = 'supplier';
      } else if (cleanHeader.includes('location') || cleanHeader.includes('shelf')) {
        newMappings[idx] = 'shelfLocation';
      }
    });
    
    setColumnMappings(newMappings);
    setStep('mapping');
  };

  const handleCustomPasteSubmit = () => {
    if (!rawText.trim()) return;
    processRawText(rawText);
  };

  const handleMapField = (colIdx: number, fieldKey: string) => {
    const updated = { ...columnMappings };
    if (fieldKey === 'ignore') {
      delete updated[colIdx];
    } else {
      // Ensure only one column is mapped to a unique product property index
      Object.keys(updated).forEach(k => {
        if (updated[parseInt(k)] === fieldKey) {
          delete updated[parseInt(k)];
        }
      });
      updated[colIdx] = fieldKey;
    }
    setColumnMappings(updated);
  };

  const handleApplyMappingsAndPreview = () => {
    // Generate draft products based on the mappings
    const dataRows = hasHeaders ? parsedRows.slice(1) : parsedRows;
    const drafts: Partial<Product>[] = [];
    
    dataRows.forEach((row, rowIdx) => {
      const draftItem: any = {};
      
      // Defaults 
      draftItem.category = defaultCategory;
      draftItem.quantity = 0;
      draftItem.price = 0;
      draftItem.costPrice = 0;
      draftItem.minStockLevel = 5;
      draftItem.unit = 'pcs';
      
      row.forEach((cellValue, colIdx) => {
        const mappedField = columnMappings[colIdx];
        if (!mappedField) return;
        
        if (mappedField === 'price' || mappedField === 'costPrice' || mappedField === 'quantity' || mappedField === 'minStockLevel') {
          // Clean non-numeric characters e.g. currency symbols or commas
          const numericClean = cellValue.replace(/[^0-9.]/g, '');
          const val = parseFloat(numericClean);
          draftItem[mappedField] = isNaN(val) ? 0 : val;
        } else if (mappedField === 'name') {
          draftItem[mappedField] = cellValue.trim();
        } else if (mappedField === 'category') {
          draftItem[mappedField] = cellValue.trim() || defaultCategory;
        } else {
          draftItem[mappedField as keyof Product] = cellValue.trim() as any;
        }
      });
      
      // Filter out entirely empty rows
      if (draftItem.name || draftItem.price || draftItem.quantity) {
        if (!draftItem.sku) {
          draftItem.sku = `SKU-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
        }
        drafts.push(draftItem);
      }
    });
    
    setDraftProducts(drafts);
    setStep('preview');
  };

  const handleUpdateDraftValue = (idx: number, key: keyof Product, value: any) => {
    const updated = [...draftProducts];
    if (key === 'price' || key === 'costPrice' || key === 'quantity' || key === 'minStockLevel') {
      const numVal = parseFloat(value);
      updated[idx][key] = isNaN(numVal) ? 0 : (numVal as any);
    } else {
      updated[idx][key] = value;
    }
    setDraftProducts(updated);
  };

  const handleRemoveDraftRow = (idx: number) => {
    setDraftProducts(draftProducts.filter((_, i) => i !== idx));
  };

  const handleCreateNewCategory = () => {
    if (newCatInput.trim()) {
      addCategory(newCatInput.trim());
      setDefaultCategory(newCatInput.trim());
      setNewCatInput('');
      setShowAddNewCategory(false);
    }
  };

  const executeBulkImport = async () => {
    setStep('importing');
    setImportProgress(0);
    
    const total = draftProducts.length;
    let successful = 0;
    let failed = 0;
    
    for (let i = 0; i < total; i++) {
      const item = draftProducts[i];
      try {
        if (!item.name || !item.name.trim()) {
          failed++;
          continue;
        }
        
        // Ensure any imported category is added locally if not existing
        if (item.category && !categories.includes(item.category)) {
          addCategory(item.category);
        }
        
        await addProduct({
          name: item.name.trim(),
          category: item.category || defaultCategory,
          quantity: Number(item.quantity) || 0,
          price: Number(item.price) || 0,
          costPrice: Number(item.costPrice) || 0,
          minStockLevel: Number(item.minStockLevel) || 5,
          unit: item.unit || 'pcs',
          sku: item.sku || `SKU-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
          barcode: item.barcode || '',
          shelfLocation: item.shelfLocation || '',
          supplier: item.supplier || '',
          color: item.color || '',
          size: item.size || '',
          expiryDate: item.expiryDate || '',
          image: item.image || ''
        });
        successful++;
      } catch (err) {
        console.error('Failed to import item', item, err);
        failed++;
      }
      
      // Artificial minimal progressive step update for beautiful UX
      setImportProgress(Math.round(((i + 1) / total) * 100));
      setImportStats({ success: successful, failed, total });
    }
    
    setStep('complete');
  };

  const handleReset = () => {
    setRawText('');
    setParsedRows([]);
    setColumnMappings({});
    setDraftProducts([]);
    setImportProgress(0);
    setImportStats({ success: 0, failed: 0, total: 0 });
    setStep('source');
  };

  return (
    <div 
      id="data-importer-backdrop" 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-slate"
    >
      <motion.div 
        id="data-importer-container"
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-2xl w-full max-w-4xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header Column */}
        <div className="p-6 border-b border-rose-100/10 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">AI-Free Offline Data Importer</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Bulk import products quickly from Excel, Sheets, or copy-pasted PDF tables.</p>
            </div>
          </div>
          <button 
            id="btn-close-importer"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Progression Breadcrumb Rail */}
        <div className="px-6 py-3 bg-slate-50/50 dark:bg-slate-950/20 border-b border-slate-100 dark:border-slate-800/80 flex items-center gap-4 text-xs font-bold text-slate-500 dark:text-slate-400 select-none overflow-x-auto scroll-container">
          <span className={`flex items-center gap-1.5 ${step === 'source' ? 'text-emerald-600 dark:text-emerald-400 font-black' : ''}`}>
            1. Data Source
          </span>
          <ChevronRight className="w-3.5 h-3.5 opacity-50" />
          <span className={`flex items-center gap-1.5 ${step === 'mapping' ? 'text-emerald-600 dark:text-emerald-400 font-black' : ''}`}>
            2. Match Fields
          </span>
          <ChevronRight className="w-3.5 h-3.5 opacity-50" />
          <span className={`flex items-center gap-1.5 ${step === 'preview' ? 'text-emerald-600 dark:text-emerald-400 font-black' : ''}`}>
            3. Review & Validate
          </span>
          <ChevronRight className="w-3.5 h-3.5 opacity-50" />
          <span className={`flex items-center gap-1.5 ${step === 'importing' || step === 'complete' ? 'text-emerald-600 dark:text-emerald-400 font-black' : ''}`}>
            4. Import Status
          </span>
        </div>

        {/* Primary Screen Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-white dark:bg-[#0a0f18]">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: CHOOSE SOURCE */}
            {step === 'source' && (
              <motion.div 
                key="step-source"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-2">
                  <button
                    id="tab-select-csv"
                    type="button"
                    onClick={() => setImportSource('csv')}
                    className={`p-4 rounded-xl text-left border transition-all flex items-start gap-3.5 cursor-pointer ${
                      importSource === 'csv' 
                        ? 'border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/10 shadow-sm' 
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 bg-transparent'
                    }`}
                  >
                    <Upload className={`w-5 h-5 mt-0.5 ${importSource === 'csv' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-white">Upload Spreadsheet (CSV)</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Accepts standard comma or semicolon separated spreadsheet exports.</p>
                    </div>
                  </button>
                  
                  <button
                    id="tab-select-paste"
                    type="button"
                    onClick={() => setImportSource('paste')}
                    className={`p-4 rounded-xl text-left border transition-all flex items-start gap-3.5 cursor-pointer ${
                      importSource === 'paste' 
                        ? 'border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/10 shadow-sm' 
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 bg-transparent'
                    }`}
                  >
                    <Clipboard className={`w-5 h-5 mt-0.5 ${importSource === 'paste' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-white">Copy-Paste PDF Tables / Text</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Copy data directly from a PDF table or Google Sheet and paste it right in.</p>
                    </div>
                  </button>
                </div>

                {importSource === 'csv' ? (
                  <div 
                    id="csv-drag-container"
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                      dragActive 
                        ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10' 
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 hover:bg-slate-50/50 dark:hover:bg-slate-900/30'
                    }`}
                  >
                    <input 
                      id="csv-file-input"
                      ref={fileInputRef}
                      type="file" 
                      accept=".csv, .txt" 
                      onChange={handleFileInput} 
                      className="hidden" 
                    />
                    <FileText className="w-12 h-12 text-slate-400 dark:text-slate-500 mb-4" />
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-bold mb-1">
                      Drag & Drop your CSV file here, or <span className="text-emerald-600 dark:text-emerald-400 font-black">Browse files</span>
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">Supports standard UTF-8 text sheets (.csv, .txt)</p>
                  </div>
                ) : (
                  <div id="paste-input-container" className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Paste Copied Table Rows Here</label>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Info className="w-3.5 h-3.5 text-slate-400" />
                        <span>Tip: Standard copy captures rows correctly</span>
                      </div>
                    </div>
                    <textarea
                      id="data-paste-textarea"
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      placeholder={`Paste from Excel/Sheets or PDF table like:\nProduct Name	Selling Price	Cost Price	Initial Qty\nWhite Bread 500g	4500	3800	24\nSunflower Oil 1L	8500	7200	12\nUganda Tea Bags	2500	1800	50`}
                      rows={8}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 p-4 font-mono text-xs text-slate-800 dark:text-slate-100 bg-transparent focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5">Delimiter / Separator</label>
                        <select
                          id="select-delimiter"
                          value={selectedDelimiter}
                          onChange={(e) => setSelectedDelimiter(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-xs text-slate-700 dark:text-slate-300 font-medium p-2.5 focus:outline-none"
                        >
                          <option value="auto">Auto-detect (Comma, Tab or Semicolon)</option>
                          <option value=",">Comma (csv)</option>
                          <option value="	">Tab (TSV from Excel/PDF)</option>
                          <option value=";">Semicolon (;)</option>
                        </select>
                      </div>
                      <div className="flex items-end justify-end">
                        <button
                          id="btn-submit-paste"
                          onClick={handleCustomPasteSubmit}
                          disabled={!rawText.trim()}
                          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-widest px-6 py-3 rounded-lg flex items-center gap-2 cursor-pointer transition-all active:scale-95 shadow-sm shadow-emerald-500/10"
                        >
                          Check Paste Data <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Info Guide Tip Alert */}
                <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-150 dark:border-slate-800/80 p-4 rounded-xl flex items-start gap-3">
                  <HelpCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                  <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed space-y-1">
                    <p className="font-bold text-slate-700 dark:text-slate-300">How to extract from a PDF sheet without AI:</p>
                    <p>Simply open your PDF invoice, purchase docket, or inventory document. Highlight the tables or listings, press <kbd className="px-1 py-0.5 bg-white dark:bg-slate-800 border dark:border-slate-750 rounded text-slate-600 dark:text-slate-300 font-mono">Ctrl + C</kbd> (or CMD + C), click the <strong>Copy-Paste PDF Tables</strong> tab above, and paste directly! Our parser breaks individual lines into grid coordinates instantly.</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 2: FIELDS MAPPING */}
            {step === 'mapping' && (
              <motion.div 
                key="step-mapping"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-6"
              >
                <div className="p-4 bg-emerald-50/30 dark:bg-emerald-950/10 border border-emerald-500/20 rounded-xl flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Map spreadsheet columns into the inventory model</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Review which column from your file corresponds to each item field below.</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-600 dark:text-slate-300 select-none">
                      <input 
                        id="check-has-headers"
                        type="checkbox" 
                        checked={hasHeaders} 
                        onChange={(e) => setHasHeaders(e.target.checked)}
                        className="rounded accent-emerald-500" 
                      />
                      First row is header labels
                    </label>
                  </div>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                          <th className="p-3.5 font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest text-[10px] w-48">Column Designation</th>
                          <th className="p-3.5 font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest text-[10px]">Column Title Label</th>
                          <th className="p-3.5 font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest text-[10px] min-w-[150px]">Row Preview Sample</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150 dark:divide-slate-800/80 bg-white dark:bg-[#070b13]">
                        {parsedRows[0]?.map((colLabel, idx) => {
                          const currentMapped = columnMappings[idx] || 'ignore';
                          const previewSample = parsedRows[1] ? parsedRows[1][idx] : (parsedRows[0] ? parsedRows[0][idx] : '');
                          
                          return (
                            <tr key={`col-map-${idx}`} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                              <td className="p-3">
                                <select
                                  id={`select-mapping-col-${idx}`}
                                  value={currentMapped}
                                  onChange={(e) => handleMapField(idx, e.target.value)}
                                  className={`w-full rounded-lg border font-bold text-xs p-2 focus:outline-none transition-colors ${
                                    currentMapped !== 'ignore' 
                                      ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50/10 dark:bg-emerald-950/5' 
                                      : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  <option value="ignore">❌ Ignore / Skip</option>
                                  {PRODUCT_FIELDS.map(f => (
                                    <option key={f.key} value={f.key}>
                                      {f.required ? '⭐️ ' : ''}{f.label}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">
                                {hasHeaders ? colLabel : `Column ${idx + 1}`}
                              </td>
                              <td className="p-3 font-mono text-slate-500 dark:text-slate-400 max-w-xs truncate">
                                {previewSample || <span className="opacity-40 italic">Empty cell</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Default Fallback Properties Setup */}
                <div className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-xl border border-slate-200/60 dark:border-slate-800 space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Fallback Properties</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5">Default Fallback Category</label>
                      <div className="flex gap-2">
                        <select
                          id="import-default-category"
                          value={defaultCategory}
                          onChange={(e) => setDefaultCategory(e.target.value)}
                          className="flex-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-transparent text-xs text-slate-700 dark:text-slate-300 font-bold p-2.5 focus:outline-none"
                        >
                          {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                        <button
                          id="btn-show-add-cat-input"
                          type="button"
                          onClick={() => setShowAddNewCategory(!showAddNewCategory)}
                          className="px-3 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-250 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold uppercase transition-colors"
                        >
                          New
                        </button>
                      </div>
                      
                      {showAddNewCategory && (
                        <div id="add-category-input-wrapper" className="mt-2.5 flex gap-2">
                          <input
                            id="input-new-category"
                            type="text"
                            value={newCatInput}
                            onChange={(e) => setNewCatInput(e.target.value)}
                            placeholder="Type new category..."
                            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs p-2 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
                          />
                          <button
                            id="btn-apply-new-category"
                            type="button"
                            onClick={handleCreateNewCategory}
                            className="bg-emerald-600 text-white font-bold text-xs uppercase px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                          >
                            Add
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col justify-end">
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                        * Mapped rows missing a category will default to <strong>{defaultCategory}</strong>. Missing quantities default to 0. Unmapped columns are skipped safely.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div id="mapping-controls" className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button 
                    id="btn-back-to-source"
                    type="button"
                    onClick={() => setStep('source')}
                    className="px-5 py-2.5 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-250 font-bold text-xs uppercase tracking-widest transition-colors"
                  >
                    Back to Source
                  </button>
                  <button 
                    id="btn-preview-data"
                    type="button"
                    onClick={handleApplyMappingsAndPreview}
                    disabled={!Object.values(columnMappings).includes('name')}
                    className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer transition-all active:scale-95 shadow-sm shadow-emerald-500/10"
                  >
                    Apply & Review <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                {!Object.values(columnMappings).includes('name') && (
                  <p id="warn-mapping-required" className="text-xs text-rose-500 font-bold text-right flex items-center justify-end gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Product Name mapping is required to proceed.
                  </p>
                )}
              </motion.div>
            )}

            {/* STEP 3: PREVIEW, VALIDATE & EDIT */}
            {step === 'preview' && (
              <motion.div 
                key="step-preview"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-emerald-50/20 dark:bg-emerald-950/5 border border-emerald-500/15 rounded-xl">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Review, Edit and Validate Imports</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">We parsed <span className="text-emerald-600 dark:text-emerald-400 font-black">{draftProducts.length} items</span>. Click any specific field below to correct text errors inside the grid prior to saving.</p>
                  </div>
                  <div className="flex shrink-0">
                    <div className="px-4 py-2 bg-emerald-120/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-lg text-center">
                      <span className="block text-lg font-black">{draftProducts.length}</span>
                      <span className="text-[9px] uppercase tracking-widest font-black">To Import</span>
                    </div>
                  </div>
                </div>

                <div className="border border-slate-250 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto max-h-[350px]">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-900 sticky top-0 z-10 shadow-sm">
                        <tr className="border-b border-slate-200 dark:border-slate-800">
                          <th className="p-3 font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest text-[9px] w-12 text-center">#</th>
                          <th className="p-3 font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest text-[9px] min-w-[150px]">Name *</th>
                          <th className="p-3 font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest text-[9px] min-w-[120px]">Category</th>
                          <th className="p-3 font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest text-[9px] w-24">Price (SHS)</th>
                          <th className="p-3 font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest text-[9px] w-24">Cost (SHS)</th>
                          <th className="p-3 font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest text-[9px] w-20">Quantity</th>
                          <th className="p-3 font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest text-[9px] w-16">Unit</th>
                          <th className="p-3 font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest text-[9px] w-24">SKU</th>
                          <th className="p-3 font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest text-[9px] w-12 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150 dark:divide-slate-800/80 bg-white dark:bg-[#070b13]">
                        {draftProducts.length === 0 ? (
                          <tr>
                            <td colSpan={9} className="p-10 text-center text-slate-400 italic">
                              No items resolved. Go back and check your mapping or pasta values.
                            </td>
                          </tr>
                        ) : (
                          draftProducts.map((p, idx) => {
                            const isNameMissing = !p.name || !p.name.trim();
                            const hasPriceWarning = Number(p.price) < Number(p.costPrice);
                            
                            return (
                              <tr 
                                key={`draft-row-${idx}`}
                                className={`hover:bg-slate-50/50 dark:hover:bg-slate-900/10 ${
                                  isNameMissing ? 'bg-rose-50/30 dark:bg-rose-950/10' : ''
                                }`}
                              >
                                <td className="p-2 font-mono text-center text-slate-400 font-bold">{idx + 1}</td>
                                <td className="p-2">
                                  <input
                                    id={`input-draft-name-${idx}`}
                                    type="text"
                                    value={p.name || ''}
                                    onChange={(e) => handleUpdateDraftValue(idx, 'name', e.target.value)}
                                    className={`w-full rounded border px-2 py-1 bg-transparent text-slate-800 dark:text-slate-100 ${
                                      isNameMissing 
                                        ? 'border-rose-500 ring-1 ring-rose-500/20' 
                                        : 'border-slate-200 dark:border-slate-850 focus:border-slate-400'
                                    }`}
                                  />
                                </td>
                                <td className="p-2">
                                  <select
                                    id={`input-draft-cat-${idx}`}
                                    value={p.category || defaultCategory}
                                    onChange={(e) => handleUpdateDraftValue(idx, 'category', e.target.value)}
                                    className="w-full rounded border border-slate-200 dark:border-slate-850 px-2 py-1 bg-transparent text-slate-800 dark:text-slate-100"
                                  >
                                    {categories.map(cat => (
                                      <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                  </select>
                                </td>
                                <td className="p-2">
                                  <input
                                    id={`input-draft-price-${idx}`}
                                    type="number"
                                    value={p.price || 0}
                                    onChange={(e) => handleUpdateDraftValue(idx, 'price', e.target.value)}
                                    className={`w-full rounded border px-2 py-1 bg-transparent text-slate-100 font-mono text-[11px] ${
                                      hasPriceWarning 
                                        ? 'border-amber-500 ring-1 ring-amber-500/20 text-amber-500' 
                                        : 'border-slate-200 dark:border-slate-850'
                                    }`}
                                  />
                                </td>
                                <td className="p-2">
                                  <input
                                    id={`input-draft-cost-${idx}`}
                                    type="number"
                                    value={p.costPrice || 0}
                                    onChange={(e) => handleUpdateDraftValue(idx, 'costPrice', e.target.value)}
                                    className="w-full rounded border border-slate-200 dark:border-slate-850 px-2 py-1 bg-transparent text-slate-100 font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-2">
                                  <input
                                    id={`input-draft-qty-${idx}`}
                                    type="number"
                                    value={p.quantity || 0}
                                    onChange={(e) => handleUpdateDraftValue(idx, 'quantity', e.target.value)}
                                    className="w-full rounded border border-slate-200 dark:border-slate-850 px-2 py-1 bg-transparent text-slate-100 font-mono text-[11px]"
                                  />
                                </td>
                                <td className="p-2">
                                  <input
                                    id={`input-draft-unit-${idx}`}
                                    type="text"
                                    value={p.unit || 'pcs'}
                                    onChange={(e) => handleUpdateDraftValue(idx, 'unit', e.target.value)}
                                    className="w-full rounded border border-slate-200 dark:border-slate-850 px-2 py-1 bg-transparent text-slate-800 dark:text-slate-100"
                                  />
                                </td>
                                <td className="p-2">
                                  <input
                                    id={`input-draft-sku-${idx}`}
                                    type="text"
                                    value={p.sku || ''}
                                    onChange={(e) => handleUpdateDraftValue(idx, 'sku', e.target.value)}
                                    className="w-full rounded border border-slate-200 dark:border-slate-850 px-2 py-1 bg-transparent text-slate-500 font-mono text-[10px]"
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  <button
                                    id={`btn-remove-draft-row-${idx}`}
                                    onClick={() => handleRemoveDraftRow(idx)}
                                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                    title="Delete product draft"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Validation Warnings Summary Block */}
                {draftProducts.some(p => !p.name || !p.name.trim()) && (
                  <div id="validation-danger-notice" className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-500/10 text-rose-600 dark:text-rose-450 rounded-xl flex items-center gap-2.5 text-xs">
                    <AlertCircle className="w-4 h-4 text-rose-500" />
                    <strong>Row inputs missing Product Name!</strong> Please make sure to fill out all empty name cells indicated, otherwise they will be skipped during importing.
                  </div>
                )}
                {draftProducts.some(p => Number(p.price) < Number(p.costPrice)) && (
                  <div id="validation-warning-notice" className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-500/10 text-amber-700 dark:text-amber-400 rounded-xl flex items-center gap-2.5 text-xs">
                    <TrendingDown className="w-4 h-4 text-amber-500" />
                    <strong>Profit Margin Alert:</strong> Some products have a Selling Price lower than their buying Cost Price (marked in Amber). This is acceptable, but review prior to bulk upload.
                  </div>
                )}

                {/* Footer Controls */}
                <div id="preview-controls" className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button 
                    id="btn-back-to-mapping"
                    type="button"
                    onClick={() => setStep('mapping')}
                    className="px-5 py-2.5 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-250 font-bold text-xs uppercase tracking-widest transition-colors"
                  >
                    Adjust Mapping
                  </button>
                  <div className="flex gap-2">
                    <button 
                      id="btn-reset-importer"
                      type="button"
                      onClick={handleReset}
                      className="px-5 py-2.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800/40 font-bold text-xs uppercase tracking-widest transition-colors"
                    >
                      Reset All
                    </button>
                    <button 
                      id="btn-confirm-import"
                      type="button"
                      onClick={executeBulkImport}
                      disabled={draftProducts.length === 0}
                      className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer transition-all active:scale-95 shadow-sm shadow-emerald-500/20"
                    >
                      <Check className="w-4 h-4" /> Import {draftProducts.length} Items
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 4: IMPORTING LOADER */}
            {step === 'importing' && (
              <motion.div 
                key="step-importing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-12 flex flex-col items-center justify-center text-center space-y-6"
              >
                <div className="relative flex items-center justify-center">
                  {/* Glowing Pulse Rings */}
                  <div className="absolute inset-x-0 w-24 h-24 bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full animate-ping" />
                  <div className="p-6 bg-emerald-50 dark:bg-slate-800 text-emerald-600 dark:text-emerald-450 border border-emerald-500/10 rounded-full relative">
                    <RefreshCw className="w-10 h-10 animate-spin" />
                  </div>
                </div>
                
                <div className="max-w-md space-y-2">
                  <h4 className="text-base font-bold text-slate-800 dark:text-white">Bulk uploading products...</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                    Uploading catalog payload database entries securely. Do not close or navigate away from the panel.
                  </p>
                </div>

                {/* Progress bar container */}
                <div className="w-full max-w-sm">
                  <div className="flex justify-between text-[10px] uppercase tracking-widest text-slate-400 font-black mb-1.5">
                    <span>PROGRESS STATUS</span>
                    <span>{importProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${importProgress}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono mt-2">
                    Imported success: {importStats.success} / Skipped or error: {importStats.failed}
                  </p>
                </div>
              </motion.div>
            )}

            {/* STEP 5: BULK COMPLETE */}
            {step === 'complete' && (
              <motion.div 
                key="step-complete"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="py-8 flex flex-col items-center justify-center text-center space-y-6"
              >
                <div className="p-4 bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 rounded-full">
                  <Check className="w-12 h-12" />
                </div>
                
                <div className="max-w-md space-y-2">
                  <h4 className="text-lg font-bold text-slate-800 dark:text-white">Import Transmitted Successfully!</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                    Inventory import compiled and resolved correctly offline first.
                  </p>
                </div>

                {/* Success metrics scoreboard */}
                <div className="grid grid-cols-2 gap-4 w-full max-w-xs bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-4 rounded-xl">
                  <div className="text-center">
                    <span className="block text-xl font-bold font-mono text-emerald-600 dark:text-emerald-450">{importStats.success}</span>
                    <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">Imported</span>
                  </div>
                  <div className="text-center border-l border-slate-200 dark:border-slate-800">
                    <span className="block text-xl font-bold font-mono text-slate-500 dark:text-slate-400">{importStats.failed}</span>
                    <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">Skipped</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    id="btn-finished-close"
                    onClick={onClose}
                    className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-widest px-8 py-3 rounded-xl cursor-pointer transition-all active:scale-95 shadow-md"
                  >
                    View Updated Inventory
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
