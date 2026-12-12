import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import './DataTable.css';

export function DataTable({
  columns = [],
  rows = [],
  rowKey = (r) => r.id,
  onRowClick,
  sortKey,
  sortDir = 'asc',
  onSort,
  selectable = false,
  selectedIds = [],
  onSelectChange,
  bulkActions,
  empty,
  caption,
}) {
  if (!rows.length && empty) return empty;

  const allSelected = rows.length > 0 && rows.every((r) => selectedIds.includes(rowKey(r)));

  const toggleAll = () => {
    if (allSelected) {
      onSelectChange?.([]);
    } else {
      onSelectChange?.(rows.map(rowKey));
    }
  };

  const toggleRow = (id) => {
    if (selectedIds.includes(id)) {
      onSelectChange?.(selectedIds.filter((x) => x !== id));
    } else {
      onSelectChange?.([...selectedIds, id]);
    }
  };

  return (
    <div className="datatable-wrap">
      {selectable && selectedIds.length > 0 && (
        <div className="datatable-bulkbar">
          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>
            {selectedIds.length} selected
          </span>
          <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {bulkActions}
          </div>
        </div>
      )}

      <div className="datatable-scroll">
        <table className="datatable">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr>
              {selectable && (
                <th style={{ width: 44 }}>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    aria-label="Select all rows"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={col.numeric ? 'is-numeric' : ''}
                  aria-sort={
                    sortKey === col.key
                      ? sortDir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined
                  }
                >
                  {col.sortable && onSort ? (
                    <button
                      type="button"
                      className="datatable-sort-btn"
                      onClick={() => onSort(col.key)}
                    >
                      <span>{col.label}</span>
                      {sortKey === col.key &&
                        (sortDir === 'asc' ? (
                          <ArrowUp size={14} aria-hidden="true" />
                        ) : (
                          <ArrowDown size={14} aria-hidden="true" />
                        ))}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const id = rowKey(row);
              const isSelected = selectedIds.includes(id);
              return (
                <tr
                  key={id}
                  className={`${onRowClick ? 'is-clickable' : ''} ${row._flash ? 'row-flash' : ''}`}
                  onClick={() => onRowClick?.(row)}
                >
                  {selectable && (
                    <td onClick={(e) => e.stopPropagation()} style={{ width: 44 }}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRow(id)}
                        aria-label={`Select row ${id}`}
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className={col.numeric ? 'is-numeric' : ''}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Responsive stacked cards for < 640px */}
      <div className="datatable-cards">
        {rows.map((row) => {
          const id = rowKey(row);
          return (
            <div
              key={id}
              className="datatable-mobile-card"
              onClick={() => onRowClick?.(row)}
              role={onRowClick ? 'button' : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              onKeyDown={(e) => {
                if (onRowClick && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onRowClick(row);
                }
              }}
            >
              {columns.map((col) => (
                <div key={col.key} className="datatable-mobile-row">
                  <span className="muted" style={{ fontWeight: 500 }}>
                    {col.label}
                  </span>
                  <span>{col.render ? col.render(row) : row[col.key]}</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
