import { Board } from "@/components/board/Board"
import styles from "./page.module.scss"

export default function Home() {
    return (
        <div className={styles.page}>
            <Board />
        </div>
    )
}
