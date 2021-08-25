import React, { useState, useEffect } from 'react';
import {
  getInventoryItems,
  getBarangMasuk,
  getTransferRequests,
  StockItem,
  BarangMasuk,
  TransferStok
} from '../api/mockData';

interface DashboardOverviewProps {
  onSelectWarehouse?: (warehouse: string) => void;
}

function formatWarehouseName(code: string): string {
  if (code === 'jkt') return 'Jakarta (Pusat)';
  if (code === 'sby') return 'Surabaya (Cabang)';
  if (code === 'mdn') return 'Medan (Cabang)';
  return 'Gudang Umum';
}

export default function DashboardOverview({ onSelectWarehouse }: DashboardOverviewProps) {
  const [items, setItems] = useState<StockItem[]>([]);
  const [transfers, setTransfers] = useState<TransferStok[]>([]);
  const [receipts, setReceipts] = useState<BarangMasuk[]>([]);

  useEffect(() => {
    setItems(getInventoryItems());
    setTransfers(getTransferRequests());
    setReceipts(getBarangMasuk());
  }, []);

  const totalStockJakarta = items.reduce((sum, item) => sum + item.stock_jakarta, 0);
  const totalStockSurabaya = items.reduce((sum, item) => sum + item.stock_surabaya, 0);
  const totalStockMedan = items.reduce((sum, item) => sum + item.stock_medan, 0);
  
  const grandTotal = totalStockJakarta + totalStockSurabaya + totalStockMedan;

  const pctJakarta = grandTotal > 0 ? Math.round((totalStockJakarta / grandTotal) * 100) : 0;
  const pctSurabaya = grandTotal > 0 ? Math.round((totalStockSurabaya / grandTotal) * 100) : 0;
  const pctMedan = grandTotal > 0 ? Math.round((totalStockMedan / grandTotal) * 100) : 0;

  const pendingTransfers = transfers.filter(t => t.status === 'PENDING' || t.status === 'IN_TRANSIT');

  /*
  const handleAutoRefresh = () => {
    console.log('Initiating auto refresh stats...');
    const updatedItems = getInventoryItems();
    setItems(updatedItems);
  };
  */

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-800">Analisis Distribusi Stok</h2>
          <p className="text-xs text-gray-500">Persentase alokasi barang dan utilitas ruang antar cabang gudang</p>
        </div>
        <div className="mt-2 sm:mt-0 text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full font-medium">
          Update Terakhir: <strong className="font-bold">Hari ini, 17:00 WIB</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Proporsi Stok per Wilayah</h3>
          
          <div>
            <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
              <span>{formatWarehouseName('jkt')}</span>
              <span>{totalStockJakarta.toLocaleString('id-ID')} unit ({pctJakarta}%)</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-3">
              <div 
                className="bg-indigo-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${pctJakarta}%` }}
              ></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
              <span>{formatWarehouseName('sby')}</span>
              <span>{totalStockSurabaya.toLocaleString('id-ID')} unit ({pctSurabaya}%)</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-3">
              <div 
                className="bg-green-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${pctSurabaya}%` }}
              ></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
              <span>{formatWarehouseName('mdn')}</span>
              <span>{totalStockMedan.toLocaleString('id-ID')} unit ({pctMedan}%)</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-3">
              <div 
                className="bg-blue-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${pctMedan}%` }}
              ></div>
            </div>
          </div>

        </div>

        <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Ringkasan Aktivitas</h4>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-600">Total Unit Terdaftar:</span>
                <span className="font-bold text-gray-800">{grandTotal.toLocaleString('id-ID')} pcs</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-600">Total Jenis SKU:</span>
                <span className="font-bold text-indigo-700">{items.length} SKU</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-600">Sirkulasi Pending:</span>
                <span className="font-bold text-yellow-600">{pendingTransfers.length} Transaksi</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-600">Penerimaan Minggu Ini:</span>
                <span className="font-bold text-green-600">+{receipts.reduce((sum, r) => sum + r.qty, 0)} pcs</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-200">
            <button 
              onClick={() => onSelectWarehouse && onSelectWarehouse('ALL')}
              className="w-full text-center text-xs bg-indigo-900 hover:bg-indigo-800 text-white font-bold py-2 px-3 rounded transition shadow-sm"
            >
              Tampilkan Semua Cabang
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
