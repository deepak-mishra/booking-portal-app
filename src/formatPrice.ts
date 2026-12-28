const CENTS_PER_EURO = 100

const euroFormat = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
})

export function formatPrice(priceCents: number): string {
  return euroFormat.format(priceCents / CENTS_PER_EURO)
}
