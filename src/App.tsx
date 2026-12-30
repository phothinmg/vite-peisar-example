import Footer from "./Footer";
import Markdown from "./Markdown";
import Header from "./Header";
function App() {
  return (
    <>
    <Header/>
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-12">
       <Markdown/>
    </main>
    <Footer/>
    </>
  )
}

export default App
