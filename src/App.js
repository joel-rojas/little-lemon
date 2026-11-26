import './App.css';
import Header from './components/blocks/Header';
import Main from './components/blocks/Main';
import Footer from './components/blocks/Footer';

function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Header />
      <Main />
      <Footer />
    </>
  );
}

export default App;
