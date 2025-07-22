/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback } from 'react';

// Importações das APIs
import { createOrder as createOrderAPI, CreateOrderDTO, OrderResponseDTO } from '@/api/orders/create-order';
import { getOrders as getOrdersAPI, OrderQueryDTO } from '@/api/orders/get-orders';
import { getOrderById as getOrderByIdAPI } from '@/api/orders/get-order-by-id';
import { cancelOrder as cancelOrderAPI } from '@/api/orders/cancel-order';

export function useOrders() {
  const [orders, setOrders] = useState<OrderResponseDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });

  const fetchOrders = useCallback(async (params: OrderQueryDTO = {}) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getOrdersAPI(params);
      setOrders(response.orders);
      setPagination({
        page: response.page,
        limit: response.limit,
        total: response.total
      });
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar pedidos');
      console.error('Erro ao buscar pedidos:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createOrder = useCallback(async (data: CreateOrderDTO) => {
    try {
      setError(null);
      const order = await createOrderAPI(data);
      await fetchOrders(); // Recarregar lista
      return order;
    } catch (err: any) {
      setError(err.message || 'Erro ao criar pedido');
      console.error('Erro ao criar pedido:', err);
      throw err;
    }
  }, [fetchOrders]);

  const getOrderById = useCallback(async (orderId: number) => {
    try {
      setError(null);
      const order = await getOrderByIdAPI(orderId);
      return order;
    } catch (err: any) {
      setError(err.message || 'Erro ao buscar pedido');
      console.error('Erro ao buscar pedido:', err);
      throw err;
    }
  }, []);

  const cancelOrder = useCallback(async (orderId: number) => {
    try {
      setError(null);
      const order = await cancelOrderAPI(orderId);
      await fetchOrders();
      return order;
    } catch (err: any) {
      setError(err.message || 'Erro ao cancelar pedido');
      console.error('Erro ao cancelar pedido:', err);
      throw err;
    }
  }, [fetchOrders]);

  return {
    orders,
    isLoading,
    error,
    pagination,
    fetchOrders,
    createOrder,
    getOrderById,
    cancelOrder,
  };
}
