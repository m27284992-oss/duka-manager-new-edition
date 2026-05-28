import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Sale, Product, BusinessProfile, Expense } from '../context/AppContext';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export const generateReceiptPDF = (sale: Sale, business: BusinessProfile) => {
  const doc = new jsPDF({
    unit: 'mm',
    format: [80, 150] // Receipt size format
  });

  // Header
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(business.shopName, 40, 10, { align: 'center' });
  
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(business.location, 40, 15, { align: 'center' });
  doc.text(`Email: ${business.ownerEmail}`, 40, 18, { align: 'center' });
  
  doc.line(5, 22, 75, 22);
  
  // Sale Info
  doc.setFont('helvetica', 'bold');
  doc.text('OFFICIAL RECEIPT', 40, 28, { align: 'center' });
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Date: ${sale.date}`, 5, 35);
  doc.text(`ID: #${sale.id.slice(-6).toUpperCase()}`, 5, 39);
  doc.text(`Method: ${sale.paymentMethod.toUpperCase()}`, 5, 43);
  if (sale.customerName) doc.text(`Customer: ${sale.customerName}`, 5, 47);
  
  // Table
  const tableData = [[
    sale.productName,
    sale.quantity.toString(),
    `SHS ${(sale.totalPrice / sale.quantity).toLocaleString()}`,
    `SHS ${sale.totalPrice.toLocaleString()}`
  ]];

  autoTable(doc, {
    startY: 52,
    head: [['Item', 'Qty', 'Price', 'Total']],
    body: tableData,
    theme: 'plain',
    styles: { fontSize: 7, cellPadding: 1 },
    headStyles: { fontStyle: 'bold' },
    margin: { left: 5, right: 5 }
  });

  const finalY = (doc as any).lastAutoTable.finalY + 5;
  
  doc.line(5, finalY, 75, finalY);
  doc.setFont('helvetica', 'bold');
  doc.text(`GRAND TOTAL: SHS ${sale.totalPrice.toLocaleString()}`, 75, finalY + 7, { align: 'right' });
  
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7);
  doc.text('Thank you for shopping at ' + business.shopName + '!', 40, finalY + 15, { align: 'center' });
  
  return doc;
};

export const generatePerformanceReportPDF = (
  sales: Sale[], 
  products: Product[], 
  expenses: Expense[],
  business: BusinessProfile,
  timeRange: string
) => {
  const doc = new jsPDF();
  
  const isService = business.type === 'service';
  const totalRevenue = sales.reduce((sum, s) => sum + s.totalPrice, 0);

  const totalPurchases = expenses.filter(e => e.category === 'Purchase').reduce((sum, e) => sum + e.amount, 0);
  const totalOperatingExpenses = expenses.filter(e => e.category === 'Operating' || e.category === 'Misc').reduce((sum, e) => sum + e.amount, 0);
  
  const serviceOperatingCosts = expenses.filter(e => e.category === 'Operating' || e.category === 'Purchase').reduce((sum, e) => sum + e.amount, 0);
  const serviceMiscExpenses = expenses.filter(e => e.category === 'Misc').reduce((sum, e) => sum + e.amount, 0);

  const totalProfit = isService
    ? totalRevenue - (serviceOperatingCosts + serviceMiscExpenses)
    : totalRevenue - (totalPurchases + totalOperatingExpenses);

  // Header
  doc.setFontSize(22);
  doc.setTextColor(16, 185, 129); // Emerald-500
  doc.text(business.shopName, 20, 20);
  
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text('Business Performance Report', 20, 30);
  doc.text(`Period: ${timeRange}`, 20, 37);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 44);

  // Summary Cards
  doc.setDrawColor(230);
  doc.rect(20, 55, 50, 25);
  doc.rect(80, 55, 50, 25);
  doc.rect(140, 55, 50, 25);

  doc.setFontSize(10);
  doc.text('REVENUE', 25, 62);
  doc.text('NET PROFIT', 85, 62);
  doc.text('SALES COUNT', 145, 62);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`SHS ${totalRevenue.toLocaleString()}`, 25, 72);
  doc.text(`SHS ${totalProfit.toLocaleString()}`, 85, 72);
  doc.text(sales.length.toString(), 145, 72);

  // Top Products Table
  doc.setFontSize(14);
  doc.text('Top Selling Products', 20, 95);
  
  const productPerformance = products.map(p => {
    const pSales = sales.filter(s => s.productId === p.id);
    const qty = pSales.reduce((sum, s) => sum + s.quantity, 0);
    const rev = pSales.reduce((sum, s) => sum + s.totalPrice, 0);
    return [p.name, qty, `SHS ${rev.toLocaleString()}`];
  }).sort((a, b) => (b[1] as number) - (a[1] as number)).slice(0, 5);

  autoTable(doc, {
    startY: 100,
    head: [['Product Name', 'Total Quantity', 'Total Revenue']],
    body: productPerformance,
    headStyles: { fillColor: [16, 185, 129] }
  });

  return doc;
};

export const generateInvestorReportPDF = (
  sales: Sale[], 
  products: Product[], 
  expenses: Expense[],
  business: BusinessProfile
) => {
  const doc = new jsPDF();
  
  // Executive Header
  doc.setFillColor(15, 23, 42); // Slate-900
  doc.rect(0, 0, 210, 60, 'F');
  
  doc.setFontSize(28);
  doc.setTextColor(255);
  doc.text(business.shopName, 20, 30);
  
  doc.setFontSize(14);
  doc.setTextColor(16, 185, 129); // Emerald-500
  doc.text('Investor Performance Overview', 20, 45);

  // Business Context
  doc.setTextColor(0);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('BUSINESS VITALITY', 20, 75);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Location: ${business.location}`, 20, 85);
  doc.text(`Founder: ${business.ownerName}`, 20, 92);
  doc.text(`Total SKU Count: ${products.length}`, 20, 99);

  // Key Metrics Grid
  const isService = business.type === 'service';
  const totalRevenue = sales.reduce((sum, s) => sum + s.totalPrice, 0);

  const totalPurchases = expenses.filter(e => e.category === 'Purchase').reduce((sum, e) => sum + e.amount, 0);
  const totalOperatingExpenses = expenses.filter(e => e.category === 'Operating' || e.category === 'Misc').reduce((sum, e) => sum + e.amount, 0);
  
  const serviceOperatingCosts = expenses.filter(e => e.category === 'Operating' || e.category === 'Purchase').reduce((sum, e) => sum + e.amount, 0);
  const serviceMiscExpenses = expenses.filter(e => e.category === 'Misc').reduce((sum, e) => sum + e.amount, 0);

  const totalProfit = isService
    ? totalRevenue - (serviceOperatingCosts + serviceMiscExpenses)
    : totalRevenue - (totalPurchases + totalOperatingExpenses);

  const margin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

  autoTable(doc, {
    startY: 110,
    head: [['Metric', 'Value', 'Status']],
    body: [
      ['Gross Lifetime Revenue', `SHS ${totalRevenue.toLocaleString()}`, 'ACTIVE'],
      ['Average Net Margin', `${margin.toFixed(1)}%`, 'HEALTHY'],
      ['Total Customer Transactions', sales.length.toString(), 'GROWING'],
      ['Inventory Asset Value', `SHS ${products.reduce((sum, p) => sum + (p.costPrice * p.quantity), 0).toLocaleString()}`, 'STABLE']
    ],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42] }
  });

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('Confidential - Intellectual Property of ' + business.shopName, 105, 280, { align: 'center' });

  return doc;
};

export const shareToWhatsApp = async (text: string, phone?: string) => {
  const url = Capacitor.isNativePlatform() 
    ? `whatsapp://send?phone=${phone || ''}&text=${encodeURIComponent(text)}`
    : `https://wa.me/${phone || ''}?text=${encodeURIComponent(text)}`;
  
  // Try window.open first, fallback to location.href
  const newWin = window.open(url, '_system');
  if (!newWin) {
    window.location.href = url;
  }
};

export const shareToSMS = async (text: string, phone?: string) => {
  const url = `sms:${phone || ''}?body=${encodeURIComponent(text)}`;
  
  const newWin = window.open(url, '_system');
  if (!newWin) {
    window.location.href = url;
  }
};

export const saveOrSharePDF = async (doc: jsPDF, filename: string, mode: 'save' | 'share' = 'share') => {
  // Sanitize the filename to replace slashes, colons, or other invalid characters with dashes
  const cleanFilename = filename.replace(/[\/\\:*?"<>|]/g, '-');
  const safeFilename = cleanFilename.endsWith('.pdf') ? cleanFilename : `${cleanFilename}.pdf`;

  if (Capacitor.isNativePlatform()) {
    try {
      const dataUri = doc.output('datauristring');
      const base64 = dataUri.split(',')[1];

      if (mode === 'save') {
        // Create an explicit folder named "Downloads" within the Documents directory
        const folderPath = `Downloads/${safeFilename}`;
        console.log('Writing file to documents/Downloads...', folderPath);
        
        const writeReq = await Filesystem.writeFile({
          path: folderPath,
          data: base64,
          directory: Directory.Documents,
          recursive: true // Automatically create intermediate parent directories (e.g. "Downloads" folder)
        });
        console.log('File written to documents/Downloads, URI:', writeReq.uri);
        alert(`PDF saved successfully to your folder:\nDocuments/Downloads/${safeFilename}`);
      } else {
        console.log('Writing file to cache...', safeFilename);
        const writeReq = await Filesystem.writeFile({
          path: safeFilename,
          data: base64,
          directory: Directory.Cache,
          recursive: true
        });
        console.log('File written to cache, URI:', writeReq.uri);
        
        await Share.share({
          title: filename,
          files: [writeReq.uri],
        });
        console.log('Share initiated successfully');
      }
    } catch (error: any) {
      console.error(`Error in native PDF export (${mode}):`, error);
      alert(`Could not export PDF: ` + (error.message || String(error)));
    }
  } else {
    if (mode === 'save') {
      doc.save(safeFilename);
    } else {
      try {
        const blob = doc.output('blob');
        const file = new File([blob], safeFilename, { type: 'application/pdf' });
        
        // Try using the Web Share API if available and supports files
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: safeFilename,
          });
          return;
        }
      } catch (error) {
        const err = error as any;
        const isCancellation = 
          err?.name === 'AbortError' || 
          err?.message?.toLowerCase().includes('cancel') ||
          err?.message?.toLowerCase().includes('abort');
        
        if (isCancellation) {
          console.log('Web share canceled by user');
          return;
        }
        console.error('Web share failed, falling back to download:', error);
      }
      
      doc.save(safeFilename);
    }
  }
};
