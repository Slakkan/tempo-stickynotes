"use client"

import { useRef, useState } from "react"

import styles from "./Board.module.scss"
import { Note, type NoteModel } from "@/components/note/Note"

const initialNote: NoteModel = {
    id: "n1",
    x: 40,
    y: 40,
    w: 260,
    h: 180,
    z: 1,
    text: "Drag me",
    color: "yellow",
}

type DragState = {
    mode: DragMode
    noteId: string
    pointerId: number
    startClientX: number
    startClientY: number
    startX: number
    startY: number
    startW: number
    startH: number
} | null

const MIN_W = 140
const MIN_H = 100

type DragMode = "move" | "resize"

function clamp(n: number, min: number, max: number) {
    return Math.max(min, Math.min(n, max))
}

function rectsOverlap(a: DOMRect, b: DOMRect) {
    return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom)
}

export function Board() {
    const [note, setNote] = useState(initialNote)
    const [drag, setDrag] = useState<DragState>(null)

    const boardRef = useRef<HTMLDivElement>(null)

    const trashRef = useRef<HTMLDivElement>(null)
    const [isOverTrash, setIsOverTrash] = useState(false)
    const [deleted, setDeleted] = useState(false)

    function startDrag(e: React.PointerEvent, noteId: string, mode: DragMode) {
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)

        setDrag({
            mode,
            noteId,
            pointerId: e.pointerId,
            startClientX: e.clientX,
            startClientY: e.clientY,
            startX: note.x,
            startY: note.y,
            startW: note.w,
            startH: note.h,
        })
    }

    function onNotePointerDown(e: React.PointerEvent, noteId: string) {
        startDrag(e, noteId, "move")
    }

    function onResizePointerDown(e: React.PointerEvent, noteId: string) {
        startDrag(e, noteId, "resize")
    }

    function onPointerMove(e: React.PointerEvent) {
        if (!drag || drag.pointerId !== e.pointerId || !boardRef.current) return

        const boardRect = boardRef.current.getBoundingClientRect()
        const dx = e.clientX - drag.startClientX
        const dy = e.clientY - drag.startClientY

        if (drag.mode === "move") {
            const nextX = drag.startX + dx
            const nextY = drag.startY + dy

            const clampedX = clamp(nextX, 0, boardRect.width - note.w)
            const clampedY = clamp(nextY, 0, boardRect.height - note.h)

            const trashEl = trashRef.current
            if (trashEl) {
                const trashRect = trashEl.getBoundingClientRect()

                // note rect in client coords using boardRect + (clampedX/Y)
                const noteRect = new DOMRect(boardRect.left + clampedX, boardRect.top + clampedY, note.w, note.h)

                setIsOverTrash(rectsOverlap(noteRect, trashRect))
            }

            setNote((n) => ({ ...n, x: clampedX, y: clampedY }))
            return
        }

        if (drag.mode === "resize") {
            setIsOverTrash(false)
            const rawW = drag.startW + dx
            const rawH = drag.startH + dy

            const maxW = boardRect.width - drag.startX
            const maxH = boardRect.height - drag.startY

            const clampedW = clamp(rawW, MIN_W, maxW)
            const clampedH = clamp(rawH, MIN_H, maxH)

            setNote((n) => ({ ...n, w: clampedW, h: clampedH }))
        }
    }

    function onPointerUp(e: React.PointerEvent) {
        if (drag && drag.mode === "move" && isOverTrash) {
            setDeleted(true)
        }
        setIsOverTrash(false)
        setDrag(null)
    }

    return (
        <main
            ref={boardRef}
            className={styles.board}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}>
            {!deleted && (
                <Note
                    note={note}
                    onNotePointerDown={onNotePointerDown}
                    onResizePointerDown={onResizePointerDown}
                />
            )}
            <div
                ref={trashRef}
                className={`${styles.trash} ${isOverTrash ? styles.trashActive : ""}`}>
                Drop here to delete
            </div>
        </main>
    )
}
