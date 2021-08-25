import React, { useState } from 'react';

interface StockItem {
  sku: string;
  name: string;
  category: string;
  rack: string;
  stock_jakarta: number;
  stock_surabaya: number;
  stock_medan: number;
  min_threshold: number;
  unit: string;
}

interface BarangMasuk {
  id: string;
  sku: string;
  qty: number;
  received_at: string;
  operator: string;
}

interface TransferStok {
  id: string;
  sku: string;
  from_warehouse: string;
  to_warehouse: string;
  qty: number;
  status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED';
  requested_at: string;
}

interface AdjustmentLog {
  id: string;
  sku: string;
  warehouse: string;
  qty_changed: number;
  reason: string;
  operator: string;
  date: string;
}

interface PurchaseOrder {
  id: string;
  sku: string;
  vendor: string;
  qty: number;
  status: 'PENDING' | 'SHIPPED';
  expected_delivery: string;
}

// Mock Data
const initialStockItems: StockItem[] = [
  { sku: 'TS-001', name: 'Kaos Polos Cotton 30s L', category: 'Pakaian', rack: 'A-01', stock_jakarta: 150, stock_surabaya: 80, stock_medan: 40, min_threshold: 50, unit: 'pcs' },
  { sku: 'TS-002', name: 'Kaos Polos Cotton 30s XL', category: 'Pakaian', rack: 'A-02', stock_jakarta: 12, stock_surabaya: 5, stock_medan: 8, min_threshold: 30, unit: 'pcs' },
  { sku: 'HD-102', name: 'Hoodie Zipper Hitam M', category: 'Pakaian', rack: 'B-04', stock_jakarta: 45, stock_surabaya: 60, stock_medan: 15, min_threshold: 25, unit: 'pcs' },
  { sku: 'DM-201', name: 'Celana Denim Slim Fit 32', category: 'Pakaian', rack: 'C-01', stock_jakarta: 80, stock_surabaya: 12, stock_medan: 22, min_threshold: 20, unit: 'pcs' },
  { sku: 'JK-305', name: 'Jaket Bomber Navy L', category: 'Jaket', rack: 'D-12', stock_jakarta: 5, stock_surabaya: 8, stock_medan: 3, min_threshold: 15, unit: 'pcs' },
  { sku: 'KT-901', name: 'Kertas Kado Motif Floral', category: 'Aksesoris', rack: 'E-03', stock_jakarta: 300, stock_surabaya: 150, stock_medan: 90, min_threshold: 100, unit: 'pack' },
  { sku: 'BT-401', name: 'Botol Tumbler Stainless 500ml', category: 'Aksesoris', rack: 'E-10', stock_jakarta: 25, stock_surabaya: 18, stock_medan: 5, min_threshold: 20, unit: 'pcs' }
];

const initialBarangMasuk: BarangMasuk[] = [
  { id: 'BM-8001', sku: 'TS-001', qty: 100, received_at: '2021-10-12 10:30', operator: 'Budi Santoso' },
  { id: 'BM-8002', sku: 'HD-102', qty: 50, received_at: '2021-10-12 11:15', operator: 'Siti Rahma' },
  { id: 'BM-8003', sku: 'KT-901', qty: 200, received_at: '2021-10-13 14:00', operator: 'Budi Santoso' },
  { id: 'BM-8004', sku: 'TS-002', qty: 30, received_at: '2021-10-14 09:45', operator: 'Andi Wijaya' }
];

const initialTransferStok: TransferStok[] = [
  { id: 'TR-5001', sku: 'TS-001', from_warehouse: 'Jakarta', to_warehouse: 'Surabaya', qty: 30, status: 'COMPLETED', requested_at: '2021-10-11 15:30' },
  { id: 'TR-5002', sku: 'HD-102', from_warehouse: 'Jakarta', to_warehouse: 'Medan', qty: 15, status: 'IN_TRANSIT', requested_at: '2021-10-13 16:45' },
  { id: 'TR-5003', sku: 'JK-305', from_warehouse: 'Surabaya', to_warehouse: 'Medan', qty: 5, status: 'PENDING', requested_at: '2021-10-15 08:00' }
];

const initialAdjustmentLogs: AdjustmentLog[] = [
  { id: 'ADJ-101', sku: 'TS-002', warehouse: 'Surabaya', qty_changed: -3, reason: 'Tikus merusak kemasan plastik di pojok rak', operator: 'Andi Wijaya', date: '2021-10-14' },
  { id: 'ADJ-102', sku: 'DM-201', warehouse: 'Jakarta', qty_changed: -2, reason: 'Salah input stock opname bulan lalu', operator: 'Budi Santoso', date: '2021-10-15' }
];

const initialPurchaseOrders: PurchaseOrder[] = [
  { id: 'PO-991', sku: 'TS-002', vendor: 'PT Sinar Garmen Indo', qty: 150, status: 'PENDING', expected_delivery: '2021-10-22' },
  { id: 'PO-992', sku: 'JK-305', vendor: 'CV Jaket Nusantara', qty: 80, status: 'SHIPPED', expected_delivery: '2021-10-18' }
];

// This helper is only used once to format status styling and should have been inlined
function getStatusColorClass(status: string): string {
  if (status === 'PENDING') return 'bg-yellow-100 text-yellow-800 border-yellow-200';
  if (status === 'IN_TRANSIT') return 'bg-blue-100 text-blue-800 border-blue-200';
  if (status === 'COMPLETED') return 'bg-green-100 text-green-800 border-green-200';
  return 'bg-gray-100 text-gray-800 border-gray-200';
}

export default function App() {
  const [stockItems] = useState<StockItem[]>(initialStockItems);
  const [barangMasuk] = useState<BarangMasuk[]>(initialBarangMasuk);
  const [transferStok] = useState<TransferStok[]>(initialTransferStok);
  const [adjustmentLogs] = useState<AdjustmentLog[]>(initialAdjustmentLogs);
  const [purchaseOrders] = useState<PurchaseOrder[]>(initialPurchaseOrders);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedRack, setSelectedRack] = useState('ALL');

  // Get unique lists for drop-downs
  const categories = Array.from(new Set(stockItems.map(item => item.category)));
  const racks = Array.from(new Set(stockItems.map(item => item.rack)));

  // One over-long function handling both filtering, rendering elements, and export math
  const filteredStockItems = stockItems.filter(item => {
    const matchQuery = item.sku.toLowerCase().includes(searchQuery.toLowerCase()) || 
                       item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchRack = selectedRack === 'ALL' || item.rack === selectedRack;
    return matchQuery && matchCategory && matchRack;
  });

  /*
  // Legacy filter function previously used during transition state
  const handleFilterReset = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedRack('ALL');
  };
  */

  // Export to CSV utility
  const handleExportCSV = () => {
    const headers = ['SKU', 'Nama Barang', 'Kategori', 'Rak', 'Stok Jakarta', 'Stok Surabaya', 'Stok Medan', 'Total Stok', 'Min Threshold', 'Unit'];
    const csvRows = [headers.join(',')];

    filteredStockItems.forEach(item => {
      const total = item.stock_jakarta + item.stock_surabaya + item.stock_medan;
      const row = [
        `"${item.sku}"`,
        `"${item.name.replace(/"/g, '""')}"`,
        `"${item.category}"`,
        `"${item.rack}"`,
        item.stock_jakarta,
        item.stock_surabaya,
        item.stock_medan,
        total,
        item.min_threshold,
        `"${item.unit}"`
      ];
      csvRows.push(row.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `rekap_stok_gudang_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate low stock items
  const lowStockAlerts = stockItems.filter(item => {
    const totalStock = item.stock_jakarta + item.stock_surabaya + item.stock_medan;
    return totalStock < item.min_threshold;
  });

  // Overview Cards calculations
  const totalJakarta = stockItems.reduce((acc, item) => acc + item.stock_jakarta, 0);
  const totalSurabaya = stockItems.reduce((acc, item) => acc + item.stock_surabaya, 0);
  const totalMedan = stockItems.reduce((acc, item) => acc + item.stock_medan, 0);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900 pb-12">
      {/* Top Navbar */}
      <nav className="bg-indigo-900 text-white shadow-md px-6 py-4 flex flex-col md:flex-row items-center justify-between">
        <div className="flex items-center space-x-3 mb-2 md:mb-0">
          <div className="bg-yellow-500 text-indigo-900 p-2 rounded font-bold text-xl tracking-wider">SG</div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Stock Dashboard Multi-Cabang</h1>
            <p className="text-xs text-indigo-200">Sistem Monitoring Gudang Jakarta, Surabaya, &amp; Medan</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-xs bg-indigo-800 text-indigo-200 px-3 py-1.5 rounded-full border border-indigo-700">
            Koneksi database pusat: <strong className="text-green-400">Aktif</strong>
          </span>
        </div>
      </nav>

      {/* Low Stock Alert Header Component */}
      {lowStockAlerts.length > 0 && (
        <div className="bg-red-50 border-b border-red-200 px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2 text-red-800">
              <svg className="w-5 h-5 flex-shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="font-semibold text-sm">
                Peringatan: Ada {lowStockAlerts.length} barang dengan total stok di bawah batas aman minimum!
              </span>
            </div>
            <div className="flex gap-2">
              {lowStockAlerts.slice(0, 3).map(item => {
                const tot = item.stock_jakarta + item.stock_surabaya + item.stock_medan;
                return (
                  <span key={item.sku} className="text-xs bg-red-100 text-red-700 font-medium px-2 py-0.5 rounded border border-red-200">
                    {item.sku} ({tot}/{item.min_threshold} {item.unit})
                  </span>
                );
              })}
              {lowStockAlerts.length > 3 && <span className="text-xs text-red-600 font-semibold align-middle">+{lowStockAlerts.length - 3} lainnya</span>}
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-6 flex-grow grid grid-cols-1 gap-6">
        
        {/* Multi-Warehouse Stock Overview Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 flex items-center space-x-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Stok Jakarta</p>
              <p className="text-2xl font-black text-gray-800">{totalJakarta.toLocaleString('id-ID')} <span className="text-xs text-gray-400 font-normal">pcs</span></p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 flex items-center space-x-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Stok Surabaya</p>
              <p className="text-2xl font-black text-gray-800">{totalSurabaya.toLocaleString('id-ID')} <span className="text-xs text-gray-400 font-normal">pcs</span></p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 flex items-center space-x-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Stok Medan</p>
              <p className="text-2xl font-black text-gray-800">{totalMedan.toLocaleString('id-ID')} <span className="text-xs text-gray-400 font-normal">pcs</span></p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 flex items-center space-x-4">
            <div className="p-3 bg-yellow-50 text-yellow-600 rounded-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Item Menipis</p>
              <p className="text-2xl font-black text-gray-800">{lowStockAlerts.length} <span className="text-xs text-gray-400 font-normal">SKU</span></p>
            </div>
          </div>
        </section>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left / Center Grid: Inventory Master Table with Filters */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col overflow-hidden">
            
            {/* Header / Actions */}
            <div className="p-5 border-b border-gray-100 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Master Inventory Barang</h2>
                <p className="text-xs text-gray-500">Saring stok dari semua rak gudang secara realtime</p>
              </div>
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-bold text-sm px-4 py-2 rounded shadow-sm transition"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Export CSV HPP</span>
              </button>
            </div>

            {/* Filters Bar */}
            <div className="p-4 bg-white border-b border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Cari SKU / Nama</label>
                <input
                  type="text"
                  className="w-full text-sm border border-gray-300 rounded px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Contoh: TS-001 / Kaos..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Kategori</label>
                <select
                  className="w-full text-sm border border-gray-300 rounded px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="ALL">Semua Kategori</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Lokasi Rak</label>
                <select
                  className="w-full text-sm border border-gray-300 rounded px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={selectedRack}
                  onChange={(e) => setSelectedRack(e.target.value)}
                >
                  <option value="ALL">Semua Rak</option>
                  {racks.map(rack => (
                    <option key={rack} value={rack}>Rak {rack}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Inventory Grid Table */}
            <div className="overflow-x-auto flex-grow">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">SKU / Nama</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Kategori &amp; Rak</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">JKT</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">SBY</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">MDN</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {filteredStockItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-sm text-gray-400">
                        Tidak ada data barang yang sesuai dengan filter.
                      </td>
                    </tr>
                  ) : (
                    filteredStockItems.map(item => {
                      const total = item.stock_jakarta + item.stock_surabaya + item.stock_medan;
                      const isLow = total < item.min_threshold;
                      return (
                        <tr key={item.sku} className={`hover:bg-gray-50 ${isLow ? 'bg-red-50/40' : ''}`}>
                          <td className="px-4 py-3">
                            <div className="text-xs font-mono font-bold text-indigo-700">{item.sku}</div>
                            <div className="text-sm font-semibold text-gray-800">{item.name}</div>
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-500">
                            <div>Kat: {item.category}</div>
                            <div>Lokasi: <span className="font-bold text-gray-700">{item.rack}</span></div>
                          </td>
                          <td className="px-4 py-3 text-right text-sm font-medium text-gray-700">{item.stock_jakarta}</td>
                          <td className="px-4 py-3 text-right text-sm font-medium text-gray-700">{item.stock_surabaya}</td>
                          <td className="px-4 py-3 text-right text-sm font-medium text-gray-700">{item.stock_medan}</td>
                          <td className="px-4 py-3 text-right text-sm font-bold text-gray-800">
                            {total} <span className="text-xs font-normal text-gray-400">{item.unit}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            {isLow ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                                Low (Min {item.min_threshold})
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-800 border border-green-200">
                                Aman
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="bg-gray-50 p-3 border-t border-gray-100 text-xs text-gray-500 text-right">
              Menampilkan {filteredStockItems.length} dari total {stockItems.length} SKU terdaftar
            </div>
          </div>

          {/* Right Column Panels */}
          <div className="space-y-6">

            {/* Branch Stock Transfer Request Status Tracker */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-2">
                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Status Transfer Antar Cabang</h3>
                <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold">Antar Gudang</span>
              </div>
              <div className="space-y-3">
                {transferStok.map(req => (
                  <div key={req.id} className="p-3 bg-gray-50 rounded border border-gray-100 text-xs">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-indigo-950">ID: {req.id}</span>
                      {/* Single-use helper is applied here */}
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusColorClass(req.status)}`}>
                        {req.status}
                      </span>
                    </div>
                    <div className="text-gray-600 mb-1">
                      Pengiriman SKU <span className="font-semibold text-gray-800">{req.sku}</span> sebanyak <span className="font-semibold text-gray-800">{req.qty} pcs</span>
                    </div>
                    <div className="flex justify-between text-[10px] text-gray-400">
                      <span>Dari: {req.from_warehouse} &rarr; Ke: {req.to_warehouse}</span>
                      <span>{req.requested_at}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Incoming Goods Entry (Barang Masuk) Ledger */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-2">
                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Barang Masuk Terbaru</h3>
                <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded font-bold">Log Ledger</span>
              </div>
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {barangMasuk.map(entry => (
                  <div key={entry.id} className="flex items-start justify-between p-2.5 rounded bg-gray-50 border border-gray-100 text-xs">
                    <div>
                      <div className="font-bold text-gray-800">{entry.sku}</div>
                      <div className="text-gray-400 text-[10px]">Oleh: {entry.operator}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold text-green-600 text-sm">+{entry.qty} pcs</div>
                      <div className="text-gray-400 text-[10px]">{entry.received_at}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pending Vendor Purchase Order Status Preview */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
              <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-2">
                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Pending Vendor Purchase Order (PO)</h3>
                <span className="text-xs bg-yellow-50 text-yellow-700 px-2 py-0.5 rounded font-bold">Suplier</span>
              </div>
              <div className="space-y-2.5">
                {purchaseOrders.map(po => (
                  <div key={po.id} className="p-3 bg-yellow-50/40 rounded border border-yellow-100 text-xs">
                    <div className="flex justify-between font-bold mb-1">
                      <span className="text-yellow-900">{po.id}</span>
                      <span className="text-gray-600">Estimasi: {po.expected_delivery}</span>
                    </div>
                    <div className="text-gray-700 mb-1">
                      Vendor: <span className="font-medium text-gray-900">{po.vendor}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span>SKU: <strong className="text-indigo-950">{po.sku}</strong> ({po.qty} pcs)</span>
                      <span className={`px-2 py-0.5 rounded font-bold ${po.status === 'SHIPPED' ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-200 text-gray-700'}`}>
                        {po.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Stock Adjustment Log Viewer with Operator Reason Notes */}
        <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
          <div className="border-b border-gray-100 pb-3 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Log Penyesuaian Stok (Stock Adjustment)</h3>
              <p className="text-xs text-gray-500">Riwayat koreksi fisik barang rusak, hilang, atau salah hitung opname</p>
            </div>
            <span className="self-start sm:self-auto text-xs bg-red-100 text-red-800 border border-red-200 px-2 py-1 rounded font-bold">
              Perlu Verifikasi Finance
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Tanggal</th>
                  <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Kode Log</th>
                  <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">SKU Barang</th>
                  <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Gudang</th>
                  <th className="px-4 py-2 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Selisih Fisik</th>
                  <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Alasan Koreksi (Operator Notes)</th>
                  <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Petugas Gudang</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100 text-xs">
                {adjustmentLogs.map(log => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap text-gray-500">{log.date}</td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono font-bold text-gray-700">{log.id}</td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-indigo-700 font-bold">{log.sku}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-600">{log.warehouse}</td>
                    <td className={`px-4 py-3 whitespace-nowrap text-right font-bold ${log.qty_changed < 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {log.qty_changed > 0 ? `+${log.qty_changed}` : log.qty_changed} pcs
                    </td>
                    <td className="px-4 py-3 text-gray-700 italic">"{log.reason}"</td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-500 font-medium">{log.operator}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12 py-6 text-center text-xs text-gray-400">
        <p>&copy; 2021 Gudang Pusat Distribusi Stock Management. Dilaporkan setiap Jumat sore untuk verifikasi HPP Finance.</p>
      </footer>
    </div>
  );
}
