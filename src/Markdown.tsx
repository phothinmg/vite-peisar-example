import README from "../README.md";

function Markdown(){
    return(
    <div className="prose prose-zinc dark:prose-invert max-w-none prose-headings:scroll-mt-20 prose-a:text-amber-600 dark:prose-a:text-amber-400">
      <README/>
    </div>
    )
}

export default Markdown;