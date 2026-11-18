import { useMemo, useState } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { ecommerceSeed } from '../data/ecommerceSeed';

const EMPTY_ECOMMERCE = {
  products: [],
  customers: [],
  orders: [],
};

export function useEcommerceData() {
  const [data, setData] = useLocalStorage('futurovest_ecommerce', ecommerceSeed);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ search: '', category: 'all', status: 'all' });

  const safeData = data && typeof data === 'object' ? data : EMPTY_ECOMMERCE;
  const products = useMemo(() => safeData.products ?? [], [safeData.products]);
  const customers = useMemo(() => safeData.customers ?? [], [safeData.customers]);
  const orders = useMemo(() => safeData.orders ?? [], [safeData.orders]);

  const categories = useMemo(
    () => ['all', ...new Set(products.map((product) => product.category || 'Geral'))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const term = filters.search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch = !term || product.name.toLowerCase().includes(term) || product.category.toLowerCase().includes(term);
      const matchesCategory = filters.category === 'all' || product.category === filters.category;
      return matchesSearch && matchesCategory;
    });
  }, [filters.category, filters.search, products]);

  const filteredOrders = useMemo(() => {
    const term = filters.search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus = filters.status === 'all' || order.status === filters.status;
      const matchesSearch = !term || order.customerName.toLowerCase().includes(term) || order.id.toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [filters.search, filters.status, orders]);

  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const totalProducts = products.reduce((sum, product) => sum + Number(product.stock || 0), 0);

  const addProduct = (payload) => {
    setLoading(true);
    setError(null);

    try {
      const normalizedProduct = {
        id: payload.id || `prod-${Date.now()}`,
        name: payload.name,
        category: payload.category,
        price: Number(payload.price || 0),
        stock: Number(payload.stock || 0),
        image: payload.image || 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80',
        featured: Boolean(payload.featured),
      };

      if (!normalizedProduct.name || !normalizedProduct.category) {
        throw new Error('Nome e categoria são obrigatórios.');
      }

      setData((prev) => ({
        ...prev,
        products: [normalizedProduct, ...(prev.products || [])],
      }));
      setLoading(false);
      return { success: true, product: normalizedProduct };
    } catch (err) {
      setError(err.message || 'Não foi possível salvar o produto.');
      setLoading(false);
      return { success: false, error: err.message || 'Não foi possível salvar o produto.' };
    }
  };

  const addCustomer = (payload) => {
    setLoading(true);
    setError(null);

    try {
      const normalizedCustomer = {
        id: payload.id || `cust-${Date.now()}`,
        name: payload.name,
        email: payload.email,
        phone: payload.phone || '',
        company: payload.company || 'Cliente novo',
        segment: payload.segment || 'corporate',
        totalSpent: Number(payload.totalSpent || 0),
      };

      if (!normalizedCustomer.name || !normalizedCustomer.email) {
        throw new Error('Nome e e-mail são obrigatórios.');
      }

      setData((prev) => ({
        ...prev,
        customers: [normalizedCustomer, ...(prev.customers || [])],
      }));
      setLoading(false);
      return { success: true, customer: normalizedCustomer };
    } catch (err) {
      setError(err.message || 'Não foi possível salvar o cliente.');
      setLoading(false);
      return { success: false, error: err.message || 'Não foi possível salvar o cliente.' };
    }
  };

  const createOrder = (payload) => {
    setLoading(true);
    setError(null);

    try {
      const selectedCustomer = customers.find((customer) => customer.id === payload.customerId);
      if (!selectedCustomer) {
        throw new Error('Cliente não encontrado.');
      }

      const items = Array.isArray(payload.items) && payload.items.length > 0 ? payload.items : [];
      if (!items.length) {
        throw new Error('Informe ao menos um item para o pedido.');
      }

      const nextProducts = products.map((product) => {
        const selectedItem = items.find((item) => item.productId === product.id);
        if (!selectedItem) return product;

        if ((product.stock || 0) < Number(selectedItem.quantity || 0)) {
          throw new Error(`Estoque insuficiente para ${product.name}.`);
        }

        return {
          ...product,
          stock: Number(product.stock || 0) - Number(selectedItem.quantity || 0),
        };
      });

      const total = items.reduce((sum, item) => {
        const product = products.find((entry) => entry.id === item.productId);
        const price = Number(product?.price || 0);
        return sum + price * Number(item.quantity || 0);
      }, 0);

      const newOrder = {
        id: payload.id || `ord-${Date.now()}`,
        customerId: selectedCustomer.id,
        customerName: selectedCustomer.name,
        status: payload.status || 'novo',
        total,
        createdAt: new Date().toISOString(),
        items: items.map((item) => {
          const product = products.find((entry) => entry.id === item.productId);
          return {
            productId: item.productId,
            name: product?.name || 'Produto',
            quantity: Number(item.quantity || 0),
            price: Number(product?.price || 0),
          };
        }),
      };

      setData((prev) => ({
        ...prev,
        products: nextProducts,
        orders: [newOrder, ...(prev.orders || [])],
      }));

      setLoading(false);
      return { success: true, order: newOrder };
    } catch (err) {
      setError(err.message || 'Não foi possível criar o pedido.');
      setLoading(false);
      return { success: false, error: err.message || 'Não foi possível criar o pedido.' };
    }
  };

  const updateOrderStatus = (id, status) => {
    setLoading(true);
    setError(null);

    try {
      setData((prev) => ({
        ...prev,
        orders: (prev.orders || []).map((order) =>
          order.id === id ? { ...order, status } : order
        ),
      }));
      setLoading(false);
      return { success: true };
    } catch (err) {
      setError(err.message || 'Não foi possível atualizar o status.');
      setLoading(false);
      return { success: false, error: err.message || 'Não foi possível atualizar o status.' };
    }
  };

  return {
    products,
    customers,
    orders,
    categories,
    filteredProducts,
    filteredOrders,
    filters,
    setFilters,
    totalRevenue,
    totalProducts,
    loading,
    error,
    addProduct,
    addCustomer,
    createOrder,
    updateOrderStatus,
  };
}

export default useEcommerceData;
