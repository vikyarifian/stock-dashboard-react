export interface StockItem {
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

export interface BarangMasuk {
  id: string;
  sku: string;
  qty: number;
  received_at: string;
  operator: string;
}

export interface TransferStok {
  id: string;
  sku: string;
  from_warehouse: string;
  to_warehouse: string;
  qty: number;
  status: 'PENDING' | 'IN_TRANSIT' | 'COMPLETED';
  requested_at: string;
}

export interface AdjustmentLog {
  id: string;
  sku: string;
  warehouse: string;
  qty_changed: number;
  reason: string;
  operator: string;
  date: string;
}

export interface PurchaseOrder {
  id: string;
  sku: string;
  vendor: string;
  qty: number;
  status: 'PENDING' | 'SHIPPED';
  expected_delivery: string;
}

const stockItems: StockItem[] = [
  { sku: 'TS-001', name: 'Kaos Polos Cotton 30s L', category: 'Pakaian', rack: 'A-01', stock_jakarta: 150, stock_surabaya: 80, stock_medan: 40, min_threshold: 50, unit: 'pcs' },
  { sku: 'TS-002', name: 'Kaos Polos Cotton 30s XL', category: 'Pakaian', rack: 'A-02', stock_jakarta: 12, stock_surabaya: 5, stock_medan: 8, min_threshold: 30, unit: 'pcs' },
  { sku: 'HD-102', name: 'Hoodie Zipper Hitam M', category: 'Pakaian', rack: 'B-04', stock_jakarta: 45, stock_surabaya: 60, stock_medan: 15, min_threshold: 25, unit: 'pcs' },
  { sku: 'DM-201', name: 'Celana Denim Slim Fit 32', category: 'Pakaian', rack: 'C-01', stock_jakarta: 80, stock_surabaya: 12, stock_medan: 22, min_threshold: 20, unit: 'pcs' },
  { sku: 'JK-305', name: 'Jaket Bomber Navy L', category: 'Jaket', rack: 'D-12', stock_jakarta: 5, stock_surabaya: 8, stock_medan: 3, min_threshold: 15, unit: 'pcs' },
  { sku: 'KT-901', name: 'Kertas Kado Motif Floral', category: 'Aksesoris', rack: 'E-03', stock_jakarta: 300, stock_surabaya: 150, stock_medan: 90, min_threshold: 100, unit: 'pack' },
  { sku: 'BT-401', name: 'Botol Tumbler Stainless 500ml', category: 'Aksesoris', rack: 'E-10', stock_jakarta: 25, stock_surabaya: 18, stock_medan: 5, min_threshold: 20, unit: 'pcs' }
];

const barangMasuk: BarangMasuk[] = [
  { id: 'BM-8001', sku: 'TS-001', qty: 100, received_at: '2021-10-12 10:30', operator: 'Budi Santoso' },
  { id: 'BM-8002', sku: 'HD-102', qty: 50, received_at: '2021-10-12 11:15', operator: 'Siti Rahma' },
  { id: 'BM-8003', sku: 'KT-901', qty: 200, received_at: '2021-10-13 14:00', operator: 'Budi Santoso' },
  { id: 'BM-8004', sku: 'TS-002', qty: 30, received_at: '2021-10-14 09:45', operator: 'Andi Wijaya' }
];

const transferRequests: TransferStok[] = [
  { id: 'TR-5001', sku: 'TS-001', from_warehouse: 'Jakarta', to_warehouse: 'Surabaya', qty: 30, status: 'COMPLETED', requested_at: '2021-10-11 15:30' },
  { id: 'TR-5002', sku: 'HD-102', from_warehouse: 'Jakarta', to_warehouse: 'Medan', qty: 15, status: 'IN_TRANSIT', requested_at: '2021-10-13 16:45' },
  { id: 'TR-5003', sku: 'JK-305', from_warehouse: 'Surabaya', to_warehouse: 'Medan', qty: 5, status: 'PENDING', requested_at: '2021-10-15 08:00' }
];

const adjustmentLogs: AdjustmentLog[] = [
  { id: 'ADJ-101', sku: 'TS-002', warehouse: 'Surabaya', qty_changed: -3, reason: 'Tikus merusak kemasan plastik di pojok rak', operator: 'Andi Wijaya', date: '2021-10-14' },
  { id: 'ADJ-102', sku: 'DM-201', warehouse: 'Jakarta', qty_changed: -2, reason: 'Salah input stock opname bulan lalu', operator: 'Budi Santoso', date: '2021-10-15' }
];

const purchaseOrders: PurchaseOrder[] = [
  { id: 'PO-991', sku: 'TS-002', vendor: 'PT Sinar Garmen Indo', qty: 150, status: 'PENDING', expected_delivery: '2021-10-22' },
  { id: 'PO-992', sku: 'JK-305', vendor: 'CV Jaket Nusantara', qty: 80, status: 'SHIPPED', expected_delivery: '2021-10-18' }
];

export function getInventoryItems(): StockItem[] {
  return stockItems;
}

export function getBarangMasuk(): BarangMasuk[] {
  return barangMasuk;
}

export function getTransferRequests(): TransferStok[] {
  return transferRequests;
}

export function getAdjustmentLogs(): AdjustmentLog[] {
  return adjustmentLogs;
}

export function getPendingPOs(): PurchaseOrder[] {
  return purchaseOrders;
}

export function exportToCSV(data: any[], filename: string): void {
  if (data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvRows = [headers.join(',')];

  data.forEach(item => {
    const row = headers.map(header => {
      const val = item[header];
      if (typeof val === 'string') {
        return `"${val.replace(/"/g, '""')}"`;
      } 
      return val !== null && val !== undefined ? val : '';
    });
    csvRows.push(row.join(','));
  });

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/*
// TODO: backup sync function built during offline server test
export function syncLocalDataToServer() {
  console.log('Syncing data to server...');
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ status: 'SUCCESS' });
    }, 2000);
  });
}
*/
