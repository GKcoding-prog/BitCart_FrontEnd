import { useEffect, useState, useCallback } from 'react';
import { api } from './client';
import { ENDPOINTS } from './endpoints';

function useApi(getter, { auto = true, deps = [], immediateParams } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(auto);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const run = useCallback(async (params) => {
    setLoading(true);
    setError(null);
    try {
      const result = await getter(params);
      setData(result);
      setLastUpdated(new Date());
      return result;
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      throw e;
    } finally {
      setLoading(false);
    }
  }, [getter]);

  useEffect(() => {
    if (auto) run(immediateParams).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps); // controlled by caller

  return { data, loading, error, lastUpdated, refetch: run };
}

export function useStats() {
  return useApi(() => api.get(ENDPOINTS.stats), { deps: [] });
}

export function useRecentOrders() {
  return useApi(() => api.get(ENDPOINTS.recentOrders), { deps: [] });
}

export function useCategories() {
  return useApi(async () => {
    const raw = await api.get(ENDPOINTS.categories);
    // raw is expected to be an array of { id, name, ... }
    if (Array.isArray(raw)) {
      return {
        categories: raw.map((c, idx) => ({
          name: c.name || `Category ${idx+1}`,
          value: c.product_count || c.count || 1, // adjust if backend adds counts
          color: ['#8884d8','#82ca9d','#ffc658','#ff7300','#a855f7'][idx % 5]
        }))
      };
    }
    return { categories: [] };
  }, { deps: [] });
}

export function useOrders(authenticated = true) {
  return useApi(() => api.get(ENDPOINTS.orders), { deps: [authenticated] });
}

export function useProducts() {
  return useApi(async () => {
    const raw = await api.get(ENDPOINTS.products);
    let products = [];
    if (Array.isArray(raw)) products = raw;
    else if (raw && Array.isArray(raw.results)) products = raw.results;
    return { products };
  }, { deps: [] });
}

export function useCustomers() {
  return useApi(async () => {
    try {
      const raw = await api.get(ENDPOINTS.customers);
      let customers = [];
      if (Array.isArray(raw)) customers = raw;
      else if (raw && Array.isArray(raw.results)) customers = raw.results;
      return { customers };
    } catch (e) {
      return { customers: [] };
    }
  }, { deps: [] });
}

export function useAnalytics() {
  return useApi(async () => {
    // Placeholder: if backend adds /stats we already have useStats; this could merge multiple endpoints
    const [stats, categories] = await Promise.allSettled([
      api.get(ENDPOINTS.stats).catch(() => null),
      api.get(ENDPOINTS.categories).catch(() => null)
    ]);
    return {
      stats: stats.status === 'fulfilled' ? stats.value : null,
      categories: categories.status === 'fulfilled' ? categories.value : null
    };
  }, { deps: [] });
}

// Cart hooks
export function useCart(auto = true) {
  return useApi(() => api.get(ENDPOINTS.cart), { auto, deps: [auto] });
}
export async function cartAddItem(productId, quantity = 1) {
  return api.post(ENDPOINTS.cartAddItem, { product_id: productId, quantity });
}
export async function cartUpdateItem(itemId, quantity) {
  return api.patch(ENDPOINTS.cartUpdateItem(itemId), { quantity });
}
export async function cartRemoveItem(itemId) {
  return api.del(ENDPOINTS.cartRemoveItem(itemId));
}

// Orders / Payments
export function useOrdersList(auto = true) {
  return useApi(() => api.get(ENDPOINTS.orders), { auto, deps: [auto] });
}
export function useOrderDetail(id, auto = !!id) {
  return useApi(() => api.get(ENDPOINTS.orderDetail(id)), { auto, deps: [id] });
}
export async function createOrderFromCart() {
  return api.post(ENDPOINTS.ordersCreateFromCart, {});
}
export function usePayments(auto = true) {
  return useApi(() => api.get(ENDPOINTS.payments), { auto, deps: [auto] });
}
export async function createPayment(orderId) {
  return api.post(ENDPOINTS.paymentCreate, { order_id: orderId });
}

// Vendor profile
export function useVendorProfile(id, auto = !!id) {
  return useApi(() => api.get(ENDPOINTS.vendorProfileDetail(id)), { auto, deps: [id] });
}
export async function upsertVendorProfile(data) {
  // API seems to use POST for create or modify
  return api.post(ENDPOINTS.vendorProfile, data);
}
export async function verifyVendorProfile(id) {
  return api.patch(ENDPOINTS.vendorVerify(id), {});
}

// Admin endpoints
export function useAdminVendors(auto = true) {
  return useApi(() => api.get(ENDPOINTS.adminVendors), { auto, deps: [auto] });
}
export function useAdminProducts(auto = true) {
  return useApi(() => api.get(ENDPOINTS.adminProducts), { auto, deps: [auto] });
}
export function useAdminDevices(auto = true) {
  return useApi(() => api.get(ENDPOINTS.adminDevices), { auto, deps: [auto] });
}
export async function adminVerifyVendor(id) {
  return api.patch(ENDPOINTS.adminVendorVerify(id), {});
}
export async function approveProduct(id) {
  return api.post(ENDPOINTS.productApprove(id), {});
}
export async function flagProduct(id, reason) {
  return api.post(ENDPOINTS.productFlag(id), { reason });
}

export function useHealth(auto = true) {
  return useApi(() => api.get(ENDPOINTS.health), { auto, deps: [auto] });
}
