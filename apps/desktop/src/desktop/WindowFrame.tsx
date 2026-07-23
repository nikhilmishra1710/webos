import type { Window } from '@nebula/kernel/src/window/Window'
import type { ReactNode } from 'react'

interface WindowFrameProps {
    children: ReactNode
    window: Window,
}

function WindowFrame({ children, window }: WindowFrameProps) {
    return (<div
        style={{
            position: "absolute",
            left: window.x,
            top: window.y,
            width: window.width,
            height: window.height,
        }}
    >
        <header>
            {window.title}
        </header>

        <main>
            {children}
        </main>
    </div>)
}

export default WindowFrame