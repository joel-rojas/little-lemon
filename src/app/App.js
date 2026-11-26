import './App.css';
import Header from '../layout/Header/Header';
import Footer from '../layout/Footer/Footer';
import Home from '../features/home/Home';

function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Header />
      <main id="main-content">
        <Home />
      </main>
      <Footer />
    </>
  );
}

export default App;
