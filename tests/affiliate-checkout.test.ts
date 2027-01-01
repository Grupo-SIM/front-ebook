import { afterEach, describe, expect, test } from 'bun:test'
import type { OrderResponseDTO } from '../src/api/orders/create-order'
import { getProductAffiliateRef, setProductAffiliateRef } from '../src/lib/affiliate-product-ref'
import { orderWithCheckout } from '../src/lib/order-checkout'

const scope = globalThis as unknown as { document?: { cookie: string } }
const original = scope.document
afterEach(() => {
  if (original) scope.document = original
  else delete scope.document
})

describe('código do afiliado', () => {
  test('guarda o código como veio no link, separado por livro', () => {
    scope.document = { cookie: '' }
    setProductAffiliateRef(8, ' aB-3_xYz ')
    expect(getProductAffiliateRef(8)).toBe('aB-3_xYz')
    expect(getProductAffiliateRef(9)).toBeUndefined()
  })
})

describe('link de pagamento', () => {
  const order = (extra: Partial<OrderResponseDTO>) => ({ id: 0, orderNumber: 'SIM-CAR-1', ...extra }) as OrderResponseDTO

  test('venda da SimIntPay usa o link da criação, sem buscar um pedido que não existe', async () => {
    const load = async () => { throw new Error('não deveria consultar') }
    expect((await orderWithCheckout(order({ checkoutUrl: 'https://checkout.test/?carrinho=CAR-1' }), load)).checkoutUrl).toBe('https://checkout.test/?carrinho=CAR-1')
  })

  test('sem link na criação, consulta o pedido', async () => {
    const load = async (id: number) => order({ id, checkoutUrl: 'https://local.test' })
    expect(await orderWithCheckout(order({ id: 7 }), load as never)).toMatchObject({ id: 7, checkoutUrl: 'https://local.test' })
  })
})
