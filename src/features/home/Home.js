import Hero from "./hero/Hero";
import Specials from "./specials/Specials";
import Testimonials from "./testimonials/Testimonials";
import About from "./about/About";

export default function Home() {
  return (
    <>
      <Hero />
      <Specials />
      <Testimonials />
      <About />
    </>
  );
}
