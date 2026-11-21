import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const ADMIN_LIST_PAGE_SIZE = 12

export function paginateList<T>(items: T[], page: number, pageSize = ADMIN_LIST_PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  return {
    page: safePage,
    totalPages,
    pageSize,
    total: items.length,
    start: items.length === 0 ? 0 : start + 1,
    end: Math.min(start + pageSize, items.length),
    items: items.slice(start, start + pageSize),
  }
}

type AdminListPaginationProps = {
  page: number
  totalPages: number
  total: number
  start: number
  end: number
  onPageChange: (page: number) => void
  label?: string
}

export function AdminListPagination({
  page,
  totalPages,
  total,
  start,
  end,
  onPageChange,
  label = 'items',
}: AdminListPaginationProps) {
  if (total === 0) return null

  return (
    <div className="flex flex-col gap-3 border-t border-gold/15 bg-surface-low/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-stone">
        Showing {start}–{end} of {total} {label}
        {totalPages > 1 ? ` · Page ${page} of ${totalPages}` : null}
      </p>
      {totalPages > 1 ? (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="gap-1.5 px-3 py-1.5 text-xs"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            className="gap-1.5 px-3 py-1.5 text-xs"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      ) : null}
    </div>
  )
}
