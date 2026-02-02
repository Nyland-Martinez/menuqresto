import { useState, useEffect } from 'react';

const STORAGE_KEY = 'pedido_data';
const MAX_AGE = 24 * 60 * 60 * 1000; // 24 horas

export const useOrderPersistance = () => {
  const [orderData, setOrderData] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Verificar antigüedad
        if (parsed.timestamp && Date.now() - parsed.timestamp < MAX_AGE) {
          return parsed.data;
        }
      }
    }
    return {
      cart: [],
      selectedTable: null,
    };
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const dataToSave = {
        data: orderData,
        timestamp: Date.now()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    }
  }, [orderData]);

  const updateOrderData = (updates) => {
    setOrderData(prev => ({ ...prev, ...updates }));
  };

  const clearOrderData = () => {
    setOrderData({
      cart: [],
      selectedTable: null,
    });
    if (typeof window !== 'undefined') {
      localStorage.removeItem('pedido_data');
    }
  };

    const resetOrderSummary = () => {
      setOrderData(prev => ({
        ...prev,
        cart: [],
        requiresInvoice: false,
        searchDocument: ''
        // Mantiene selectedTable y selectedCustomer para reutilizar
      }));
    };

  const resetCompleteOrder = () => {
    const clearedData = {
      cart: [],
      selectedTable: null,
      requiresInvoice: false,
      searchDocument: ''
    };
    setOrderData(clearedData);
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('current_order');
    }
  };


  return {
    ...orderData,
    updateOrderData,
    resetOrderSummary,  
    resetCompleteOrder, 
    setCart: (cart) => updateOrderData({ cart }),
    setSelectedTable: (table) => updateOrderData({ selectedTable: table }),
    setRequiresInvoice: (requires) => updateOrderData({ requiresInvoice: requires }),
    setSearchDocument: (document) => updateOrderData({ searchDocument: document })
  };
};