import { getDb } from './database'
import type { Document, CreateDocumentArgs, UpdateDocumentArgs } from '../../shared/types'
import { nanoid } from 'nanoid'

function rowToDocument(row: Record<string, unknown>): Document {
  return {
    id: row.id as string,
    parentId: (row.parent_id as string | null) ?? null,
    title: row.title as string,
    icon: (row.icon as string | null) ?? null,
    content: row.content as string,
    isExpanded: Boolean(row.is_expanded),
    position: row.position as number,
    createdAt: row.created_at as number,
    updatedAt: row.updated_at as number,
  }
}

export function listDocuments(): Document[] {
  const db = getDb()
  const rows = db.prepare('SELECT * FROM documents ORDER BY position ASC').all()
  return rows.map(r => rowToDocument(r as Record<string, unknown>))
}

export function createDocument(args: CreateDocumentArgs): Document {
  const db = getDb()
  const now = Date.now()
  const id = nanoid()

  const maxPos = db
    .prepare('SELECT MAX(position) as m FROM documents WHERE parent_id IS ?')
    .get(args.parentId) as { m: number | null }

  const position = (maxPos.m ?? 0) + 1

  db.prepare(`
    INSERT INTO documents (id, parent_id, title, icon, content, is_expanded, position, created_at, updated_at)
    VALUES (?, ?, ?, NULL, '{}', 0, ?, ?, ?)
  `).run(id, args.parentId ?? null, args.title ?? 'Untitled', position, now, now)

  return rowToDocument(
    db.prepare('SELECT * FROM documents WHERE id = ?').get(id) as Record<string, unknown>
  )
}

export function updateDocument(args: UpdateDocumentArgs): void {
  const db = getDb()
  const now = Date.now()

  const fields: string[] = []
  const values: unknown[] = []

  if (args.title !== undefined) { fields.push('title = ?'); values.push(args.title) }
  if (args.icon !== undefined) { fields.push('icon = ?'); values.push(args.icon) }
  if (args.content !== undefined) { fields.push('content = ?'); values.push(args.content) }
  if (args.isExpanded !== undefined) { fields.push('is_expanded = ?'); values.push(args.isExpanded ? 1 : 0) }
  if (args.position !== undefined) { fields.push('position = ?'); values.push(args.position) }
  if (args.parentId !== undefined) { fields.push('parent_id = ?'); values.push(args.parentId) }

  if (fields.length === 0) return

  fields.push('updated_at = ?')
  values.push(now)
  values.push(args.id)

  db.prepare(`UPDATE documents SET ${fields.join(', ')} WHERE id = ?`).run(...values)
}

export function deleteDocument(id: string): void {
  const db = getDb()
  // 자식 문서들 parent_id를 null로 설정 후 삭제 (ON DELETE SET NULL)
  db.prepare('DELETE FROM documents WHERE id = ?').run(id)
}
