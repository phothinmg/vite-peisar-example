
function Footer(){
    const year = new Date().getFullYear()
    return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 py-8 text-center text-sm text-zinc-500">
        <div className="max-w-3xl mx-auto px-4">
        © {year} Vite Peisar Example. Built with encre-css.
        </div>
    </footer>
    )
}

export default Footer;