import React, { useState, useEffect } from 'react';
import {
  getBarangMasuk,
  getTransferRequests,
  getInventoryItems,
  BarangMasuk,
  TransferStok,
  StockItem
} from '../api/mockData';

// This helper is only used once to get the warehouse badge styling and should have been inlined
function getWarehouseBadgeClass(warehouse: string): string {
  const w = warehouse.toLowerCase();
  if (w === 'jakarta') return 'bg-indigo-100 text-indigo-800 border-indigo-200';
  if (w === 'surabaya') return 'bg-green-100 text-green-800 border-green-200';
  if (w === 'medan') return 'bg-blue-100 text-blue-800 border-blue-200';
  return 'bg-gray-100 text-gray-800 border-gray-200';
}

export default function StockMovement() {
  const [barangMasukList, setBarangMasukList] = useState<BarangMasuk[]>([]);
  const [transferList, setTransferList] = useState<TransferStok[]>([]);
  const [inventoryItems, setInventoryItems] = useState<StockItem[]>([]);

  // Active tab selection
  const [activeTab, setActiveTab] = useState<'barang_masuk' | 'transfer'>('barang_masuk');

  // Form State: Barang Masuk (Incoming Goods)
  const [bmSku, setBmSku] = useState('');
  const [bmQty, setBmQty] = useState<number>(0);
  const [bmOperator, setBmOperator] = useState('');

  // Form State: Transfer Stok
  const [tfSku, setTfSku] = useState('');
  const [tfFrom, setTfFrom] = useState('Jakarta');
  const [tfTo, setTfTo] = useState('Surabaya');
  const [tfQty, setTfQty] = useState<number>(0);

  useEffect(() => {
    setBarangMasukList(getBarangMasuk());
    setTransferList(getTransferRequests());
    setInventoryItems(getInventoryItems());
  }, []);

  // Form submit handler for new incoming goods ledger
  const handleAddBarangMasuk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bmSku || bmQty <= 0 || !bmOperator) {
      alert('Mohon lengkapi seluruh field formulir Barang Masuk!');
      return;
    }

    const newEntry: BarangMasuk = {
      id: `BM-${Math.floor(8000 + Math.random() * 1000)}`,
      sku: bmSku,
      qty: bmQty,
      received_at: new Date().toISOString().slice(0, 16).replace('T', ' '),
      operator: bmOperator
    };

    setBarangMasukList([newEntry, ...barangMasukList]);
    
    // Reset form
    setBmSku('');
    setBmQty(0);
    setBmOperator('');

    /*
    // Backup routine to force sync to internal localstorage before DB push
    const stored = localStorage.getItem('local_bm_backup') || '[]';
    const parsed = JSON.parse(stored);
    parsed.push(newEntry);
    localStorage.setItem('local_bm_backup', JSON.stringify(parsed));
    */
  };

  // Form submit handler for stock transfers requests
  const handleAddTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tfSku || tfQty <= 0) {
      alert('Mohon pilih SKU dan kuantitas barang!');
      return;
    }
    if (tfFrom === tfTo) {
      alert('Gudang Asal dan Gudang Tujuan tidak boleh sama!');
      return;
    }

    const newTransfer: TransferStok = {
      id: `TR-${Math.floor(5000 + Math.random() * 1000)}`,
      sku: tfSku,
      from_warehouse: tfFrom,
      to_warehouse: tfTo,
      qty: tfQty,
      status: 'PENDING',
      requested_at: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };

    setTransferList([newTransfer, ...transferList]);

    // Reset form
    setTfSku('');
    setTfQty(0);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Tabs Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-gray-800">Transaksi &amp; Pergerakan Stok</h2>
          <p className="text-xs text-gray-500">Kelola data Barang Masuk (Receipt) dan mutasi transfer antar cabang gudang</p>
        </div>
        <div className="flex bg-gray-200 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('barang_masuk')}
            className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
              activeTab === 'barang_masuk'
                ? 'bg-white text-indigo-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Barang Masuk Ledger
          </button>
          <button
            onClick={() => setActiveTab('transfer')}
            className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
              activeTab === 'transfer'
                ? 'bg-white text-indigo-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Transfer Antar Cabang
          </button>
        </div>
      </div>

      <div className="p-6">
        {activeTab === 'barang_masuk' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form Input Barang Masuk */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-4">Formulir Barang Masuk</h3>
              <form onSubmit={handleAddBarangMasuk} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Pilih SKU Barang</label>
                  <select
                    className="w-full text-sm border border-gray-300 rounded px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={bmSku}
                    onChange={(e) => setBmSku(e.target.value)}
                    required
                  >
                    <option value="">-- Pilih SKU --</option>
                    {inventoryItems.map((item) => (
                      <option key={item.sku} value={item.sku}>
                        {item.sku} - {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Jumlah Masuk (Qty)</label>
                  <input
                    type="number"
                    className="w-full text-sm border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="0"
                    value={bmQty || ''}
                    onChange={(e) => setBmQty(parseInt(e.target.value) || 0)}
                    min="1"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Petugas Operator Gudang</label>
                  <input
                    type="text"
                    className="w-full text-sm border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nama lengkap operator"
                    value={bmOperator}
                    onChange={(e) => setBmOperator(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold text-xs uppercase tracking-wider py-2.5 rounded shadow-sm transition"
                >
                  Simpan Barang Masuk
                </button>
              </form>
            </div>

            {/* Ledger View Table */}
            <div className="lg:col-span-2">
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">ID Ledger</th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Barang / SKU</th>
                      <th className="px-4 py-2 text-right text-xs font-bold text-gray-500 uppercase">Kuantitas</th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Waktu Terima</th>
                      <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Operator</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100 text-xs">
                    {barangMasukList.map((entry) => (
                      <tr key={entry.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono font-bold text-gray-700">{entry.id}</td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-indigo-900">{entry.sku}</div>
                          <div className="text-gray-500 text-[10px]">
                            {inventoryItems.find((i) => i.sku === entry.sku)?.name || 'Nama barang tidak ditemukan'}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-extrabold text-green-600">+{entry.qty} pcs</td>
                        <td className=