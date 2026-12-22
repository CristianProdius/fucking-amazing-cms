'use client'
import type { DefaultCellComponentProps, SelectFieldClient } from 'payload'

import { StatusCell } from '@payloadcms/ui'

/** Proves that a `_status` field with `options: []` can replace the cell and keep the options. */
export function StatusChipCell(props: DefaultCellComponentProps<SelectFieldClient>) {
  return (
    <span className="audiviz-status-chip">
      <StatusCell {...props} />
    </span>
  )
}
