import { create } from 'zustand'

const useStore = create((set, get) => ({
  // ── Navigation ──────────────────────────────────────────
  activePage: 'dashboard',
  setActivePage: (page) => set({ activePage: page }),

  // ── Online status ────────────────────────────────────────
  isOnline: navigator.onLine,
  setOnline: (val) => set({ isOnline: val }),

  // ── KPIs ─────────────────────────────────────────────────
  kpis: {
    revenue: 847000,
    profit: 214000,
    salesToday: 38,
    mpesaIn: 92000,
    mpesaTxns: 14,
    revenueChange: 12.4,
    profitMargin: 8.1,
    salesChange: -3,
  },

  // ── Sales chart data ─────────────────────────────────────
  salesData: [
    { day: 'Mon', sales: 42000 },
    { day: 'Tue', sales: 61000 },
    { day: 'Wed', sales: 38000 },
    { day: 'Thu', sales: 74000 },
    { day: 'Fri', sales: 88000 },
    { day: 'Sat', sales: 52000 },
  ],

  // ── M-Pesa payments ──────────────────────────────────────
  payments: [
    { id: 1, phone: '+254 712 ***234', amount: 4500,  time: '09:14', matched: true  },
    { id: 2, phone: '+254 733 ***891', amount: 12000, time: '09:32', matched: true  },
    { id: 3, phone: '+254 700 ***556', amount: 2300,  time: '10:05', matched: false },
    { id: 4, phone: '+254 722 ***007', amount: 8750,  time: '10:41', matched: true  },
    { id: 5, phone: '+254 711 ***320', amount: 500,   time: '11:02', matched: false },
  ],

  // ── Inventory ─────────────────────────────────────────────
  inventory: [
    { id: 1, name: 'Unga Duma 2kg',   sku: 'UNG-002', qty: 4,  maxQty: 120, price: 180,  buyPrice: 150, supplier: 'Unga Ltd'     },
    { id: 2, name: 'Cooking Oil 1L',  sku: 'OIL-001', qty: 11, maxQty: 80,  price: 220,  buyPrice: 185, supplier: 'Bidco Africa'  },
    { id: 3, name: 'Sugar 1kg',       sku: 'SUG-003', qty: 22, maxQty: 100, price: 160,  buyPrice: 130, supplier: 'Mumias Sugar'  },
    { id: 4, name: 'Maize (90kg)',    sku: 'MAZ-007', qty: 3,  maxQty: 50,  price: 3800, buyPrice: 3200, supplier: 'NCPB'        },
    { id: 5, name: 'Blueband 500g',   sku: 'BBD-012', qty: 8,  maxQty: 60,  price: 280,  buyPrice: 240, supplier: 'Unilever KE'  },
    { id: 6, name: 'Milk 500ml',      sku: 'MLK-004', qty: 30, maxQty: 80,  price: 65,   buyPrice: 55,  supplier: 'Brookside'    },
    { id: 7, name: 'Bread 400g',      sku: 'BRD-009', qty: 18, maxQty: 50,  price: 55,   buyPrice: 42,  supplier: 'Kenblest'     },
  ],

  updateInventoryItem: (id, updates) =>
    set((state) => ({
      inventory: state.inventory.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    })),

  addInventoryItem: (item) =>
    set((state) => ({
      inventory: [...state.inventory, { ...item, id: Date.now() }],
    })),

  // ── Sales records ─────────────────────────────────────────
  sales: [
    { id: 1, product: 'Cooking Oil 1L',  qty: 3,  total: 660,  time: '08:45', method: 'M-Pesa' },
    { id: 2, product: 'Unga Duma 2kg',   qty: 5,  total: 900,  time: '09:10', method: 'Cash'   },
    { id: 3, product: 'Sugar 1kg',       qty: 2,  total: 320,  time: '09:30', method: 'M-Pesa' },
    { id: 4, product: 'Bread 400g',      qty: 4,  total: 220,  time: '10:00', method: 'Cash'   },
    { id: 5, product: 'Maize (90kg)',     qty: 1,  total: 3800, time: '10:20', method: 'M-Pesa' },
  ],

  addSale: (sale) =>
    set((state) => ({
      sales: [
        {
          ...sale,
          id: sale.id ?? Date.now(),
          time: sale.time ?? new Date().toTimeString().slice(0,5),
        },
        ...state.sales.filter((existing) => existing.id !== sale.id),
      ],
    })),
  setSales: (sales) => set({ sales }),

  // ── AI chat messages ──────────────────────────────────────
  chatMessages: [
    { role: 'ai', text: 'Hello! I can help you analyze sales, check stock, or give profit insights. What would you like to know?' },
  ],
  addChatMessage: (msg) =>
    set((state) => ({ chatMessages: [...state.chatMessages, msg] })),
}))

export default useStore
