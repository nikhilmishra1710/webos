import type { Window } from '@nebula/kernel/src/window/Window'

interface Props {
    window: Window
}

export function WindowComponent({ window }: Props) {
    return (
        <div>Window</div>
    )
}