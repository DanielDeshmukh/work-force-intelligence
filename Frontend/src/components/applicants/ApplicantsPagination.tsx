type ApplicantsPaginationProps = {
  page: number
  totalPages: number
  onPage: (page: number) => void
}

export function ApplicantsPagination({
  page,
  totalPages,
  onPage,
}: ApplicantsPaginationProps) {
  if (totalPages < 2) return null

  const visibleNums = [1, 2].filter((n) => n <= totalPages)
  const onLastPage = page === totalPages
  const forwardLabel =
    totalPages > 2 && page === totalPages - 1 ? 'Last ›' : 'Next ›'

  return (
    <div className="pgr">
      <button
        type="button"
        className="pgb pn"
        disabled={page === 1}
        onClick={() => onPage(page - 1)}
      >
        ‹ Previous
      </button>
      {visibleNums.map((n) => (
        <button
          key={n}
          type="button"
          className={`pgb pc${n === page ? ' on' : ''}`}
          onClick={() => onPage(n)}
        >
          {n}
        </button>
      ))}
      <button
        type="button"
        className="pgb pn"
        disabled={onLastPage}
        onClick={() => onPage(page + 1)}
      >
        {forwardLabel}
      </button>
    </div>
  )
}