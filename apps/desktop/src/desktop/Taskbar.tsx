interface Props {
    startOpen: boolean;
    onToggleStart: () => void;
}

export function Taskbar({ startOpen, onToggleStart }: Props) {
    return (
        <div className='absolute bottom-0 left-0 right-0 h-14 border-t border-white/10 bg-black/60 backdrop-blur-md'>
            <div className='flex h-full items-center px-3 gap-3'>
                <button
                    onClick={onToggleStart}
                    className='flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition'
                >
                    <span className='font-bold'>N</span>
                </button>

                <div className='flex-1' />

                <div className='text-sm text-white/70'>
                    {new Date().toLocaleTimeString()}
                </div>
            </div>
        </div>
    );
}