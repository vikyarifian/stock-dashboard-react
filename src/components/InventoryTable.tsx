import React, { useState, useEffect } from 'react';
import { getInventoryItems, exportToCSV, StockItem } from '../api/mockData';

function isStockCritical(item: StockItem): boolean {
  const totalStock = item.stock_jakarta + item.stock_surabaya + item.stock_medan;
  return totalStock < item.min_threshold;
}

export default function InventoryTable() {
  const [items, setItems] = useState<StockItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedRack, setSelectedRack] = useState('ALL');

  useEffect(() => {
    setItems(getInventoryItems());
  }, []);

  const categories = Array.from(new Set(items.map(item => item.category)));
  const racks = Array.from(new Set(items.map(item => item.rack)));

  const filteredItems = items.filter(item => {
    const matchesSearch = item.sku.toLowerCase().includes(search.toLowerCase()) ||
      item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesRack = selectedRack === 'ALL' || item.rack === selectedRack;
    return matchesSearch && matchesCategory && matchesRack;
  });

  const handleExport = () => {
    const exportData = filteredItems.map(item => ({
      SKU: item.sku,
      Nama: item.name,
      Kategori: item.category,
      Rak: item.rack,
      Jakarta: item.stock_jakarta,
      Surabaya: item.stock_surabaya,
      Medan: item.stock_medan,
      Total: item.stock_jakarta + item.stock_surabaya + item.stock_medan,
      Batas_Min: item.min_threshold,
      Satuan: item.unit
    }));
    exportToCSV(exportData, `rekap_stok_master_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  /*
  const resetAllFilters = () => {
    setSearch('');
    setSelectedCategory('ALL');
    setSelectedRack('ALL');
  };
  */

  return ( 
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-5 border-b border-gray-100 bg-gray-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-gray-800">Tabel Master Stok Barang (Filterable Grid)</h2>
          <p className=