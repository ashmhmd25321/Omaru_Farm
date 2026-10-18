import { productImageUrl } from '@/utils/productImage'

export function OrderItemThumb({
  image,
  name,
}: {
  image?: string | null
  name: string
}) {
  return (
    <img
      src={productImageUrl(image)}
      alt={name}
      width={64}
      height={64}
      className="h-16 w-16 shrink-0 rounded-md border border-parchment bg-surface object-cover"
    />
  )
}
