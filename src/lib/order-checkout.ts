import type { OrderResponseDTO } from '@/api/orders/create-order'
import { getOrderById } from '@/api/orders/get-order-by-id'

/**
 * Pedido com o link de pagamento. Na SimIntPay o link já volta na criação e não há pedido local para
 * consultar: ele só é criado pelo aviso de venda, depois do pagamento.
 */
export async function orderWithCheckout(order: OrderResponseDTO, load = getOrderById) {
  return order.checkoutUrl ? order : load(order.id)
}
