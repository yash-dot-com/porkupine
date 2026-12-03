"use client"

import { Button } from "@teamofsilicons/silicon-ui/button"
import { motionTokens } from "@teamofsilicons/silicon-ui/motion-tokens"
import { ArrowUp, ChevronsUpDown } from "lucide-react"
import { Component, createRef, type ReactNode } from "react"

type SortValue = string | number | null | undefined

export type TableSort = { column: string; direction: "ascending" | "descending" }
export type TableColumn<Row> = {
  key: string
  label: string
  width: string
  numeric?: boolean
  sortValue?: (row: Row) => SortValue
  render: (row: Row) => ReactNode
}

type TableProps<Row> = {
  rows: readonly Row[]
  columns: readonly TableColumn<Row>[]
  rowId: (row: Row) => string
  label: string
  empty?: ReactNode
} & ({ sort?: undefined; onSortChange?: never } | {
  sort: TableSort | null
  onSortChange: (sort: TableSort | null) => void
})

type SortState = { sort: TableSort | null }
type RowPositions = Map<HTMLTableRowElement, number>

const alphabetical = new Intl.Collator("en-IN", { sensitivity: "base", numeric: true })

function nextSort(sort: TableSort | null, column: string): TableSort | null {
  if (sort?.column !== column) return { column, direction: "ascending" }
  if (sort.direction === "ascending") return { column, direction: "descending" }
  return null
}

function compareValues(left: SortValue, right: SortValue, direction: TableSort["direction"]) {
  const leftMissing = left === null || left === undefined || left === ""
  const rightMissing = right === null || right === undefined || right === ""
  if (leftMissing || rightMissing) return Number(leftMissing) - Number(rightMissing)

  const comparison = typeof left === "number" && typeof right === "number"
    ? left - right : alphabetical.compare(String(left), String(right))
  return direction === "ascending" ? comparison : -comparison
}

export class SortableTable<Row> extends Component<TableProps<Row>, SortState, RowPositions | null> {
  state: SortState = { sort: null }
  private table = createRef<HTMLTableElement>()
  private animations: Animation[] = []

  private get currentSort() {
    return this.props.sort === undefined ? this.state.sort : this.props.sort
  }

  getSnapshotBeforeUpdate(previousProps: TableProps<Row>, previousState: SortState): RowPositions | null {
    const previousSort = previousProps.sort === undefined ? previousState.sort : previousProps.sort
    const sort = this.currentSort
    if (previousSort?.column === sort?.column && previousSort?.direction === sort?.direction) return null
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof Element.prototype.animate !== "function") return null

    const rows = this.table.current?.querySelectorAll<HTMLTableRowElement>("[data-sort-row]")
    return rows ? new Map(Array.from(rows, (row) => [row, row.getBoundingClientRect().top])) : null
  }

  componentDidUpdate(_previousProps: TableProps<Row>, _previousState: SortState, positions: RowPositions | null) {
    const table = this.table.current
    if (!positions || !table) return
    this.animations.forEach((animation) => animation.cancel())

    const spring = getComputedStyle(table).getPropertyValue("--ease-spring").trim()
    const easing = CSS.supports("animation-timing-function", spring)
      ? spring : `cubic-bezier(${motionTokens.ease.standard.join(",")})`
    // Measure the new layout before applying any row transforms.
    const moves = [...positions].filter(([row]) => table.contains(row))
      .map(([row, top]) => ({ row, offset: top - row.getBoundingClientRect().top }))
      .filter(({ offset }) => Math.abs(offset) >= 1)
    this.animations = moves.map(({ row, offset }) => row.animate(
      [{ transform: `translateY(${offset}px)` }, { transform: "translateY(0)" }],
      { duration: motionTokens.duration.considered * 1000, easing },
    ))
  }

  componentWillUnmount() {
    this.animations.forEach((animation) => animation.cancel())
  }

  private cycleSort(column: string) {
    if (this.props.sort !== undefined) this.props.onSortChange(nextSort(this.props.sort, column))
    else this.setState(({ sort }) => ({ sort: nextSort(sort, column) }))
  }

  render() {
    const { columns, rows, rowId, label, empty } = this.props
    const sort = this.currentSort
    const sortValue = columns.find((column) => column.key === sort?.column)?.sortValue
    const orderedRows = sort && sortValue
      ? rows.map((row) => ({ row, value: sortValue(row) }))
        .sort((left, right) => compareValues(left.value, right.value, sort.direction))
        .map(({ row }) => row)
      : rows

    return (
      <table ref={this.table} className="sortable-table" role="table" aria-label={label}>
        <colgroup>
          {columns.map((column) => <col key={column.key} style={{ width: column.width }} data-sorted={sort?.column === column.key || undefined} />)}
        </colgroup>
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((column) => {
              const direction = sort?.column === column.key ? sort.direction : undefined
              const action = direction === "ascending" ? "sort descending" : direction === "descending" ? "restore default order" : "sort ascending"
              return (
                <th key={column.key} scope="col" role="columnheader" data-numeric={column.numeric || undefined}
                  data-sortable={Boolean(column.sortValue) || undefined} aria-sort={direction}>
                  {column.sortValue ? (
                    <Button type="button" variant="ghost" size="sm" className="table-sort-button"
                      aria-label={`${column.label}, ${action}`} onClick={() => this.cycleSort(column.key)}>
                      <span>{column.label}</span>
                      <span className="table-sort-icon" aria-hidden="true">
                        <ChevronsUpDown className="table-sort-hint" size={14} />
                        <ArrowUp className="table-sort-arrow" size={14} />
                      </span>
                    </Button>
                  ) : column.label}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {orderedRows.length ? orderedRows.map((row) => (
            <tr key={rowId(row)} role="row" data-sort-row>
              {columns.map((column) => (
                <td key={column.key} role="cell" data-numeric={column.numeric || undefined} data-label={column.label}
                  data-sorted={sort?.column === column.key || undefined}>{column.render(row)}</td>
              ))}
            </tr>
          )) : (
            <tr role="row"><td role="cell" colSpan={columns.length}>{empty ?? "No rows to show"}</td></tr>
          )}
        </tbody>
      </table>
    )
  }
}
