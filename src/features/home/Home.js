import useDocumentTitle from "../../shared/hooks/useDocumentTitle";
import Hero from "./hero/Hero";
import Specials from "./specials/Specials";
import Testimonials from "./testimonials/Testimonials";
import About from "./about/About";

export default function Home() {
  useDocumentTitle();

  return (
    <>
      <Hero />
      <Specials />
      <Testimonials />
      <About />
    </>
  );
}
