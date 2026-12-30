
function Header(){
    return(
    <header className="sticky top-0 z-10 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
        <a href="/" className="font-bold text-lg tracking-tight hover:text-amber-600 dark:hover:text-amber-400">
            Vite Peisar Example
        </a>
        <nav className="flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            <button
                id="theme-toggle"
                type="button"
                aria-label="Toggle dark mode"
                onClick={() => {
                    const isDark = document.documentElement.classList.toggle('dark');
                    localStorage.theme = isDark ? 'dark' : 'light';
                }}
                className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
            🌓
            </button>
        </nav>
        </div>
    </header>
    )
}

export default Header;