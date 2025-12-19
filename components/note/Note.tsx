"use client"

import styles from "./Note.module.scss"

export type NoteModel = {
    id: string
    x: number
    y: number
    w: number
    h: number
    z: number
    text: string
    color?: "yellow" | "pink" | "blue" | "green"
}

type NoteProps = {
    note: NoteModel
    onNotePointerDown: (e: React.PointerEvent, noteId: string) => void
    onResizePointerDown: (e: React.PointerEvent, noteId: string) => void
}

export function Note({ note, onNotePointerDown, onResizePointerDown }: NoteProps) {
    const colorClass =
        note.color === "pink"
            ? styles.pink
            : note.color === "blue"
              ? styles.blue
              : note.color === "green"
                ? styles.green
                : styles.yellow

    return (
        <div
            className={`${styles.note} ${colorClass}`}
            style={{ left: note.x, top: note.y, width: note.w, height: note.h, zIndex: note.z }}
            onPointerDown={(e) => onNotePointerDown(e, note.id)}>
            <div className={styles.header}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src='/icons/drag_indicator.svg'
                    className={styles.grip}
                    alt=''
                    draggable={false}
                />
            </div>

            <div className={styles.body}>{note.text}</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src='/icons/picture_in_picture_medium.svg'
                className={styles.resizeHandle}
                alt=''
                draggable={false}
                onPointerDown={(e) => {
                    e.stopPropagation() // IMPORTANT: don’t start move
                    onResizePointerDown(e, note.id)
                }}
            />
        </div>
    )
}
