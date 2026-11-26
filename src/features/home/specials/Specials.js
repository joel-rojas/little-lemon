import Button from "../../../shared/ui/button/button";
import SpecialCard from "./SpecialCard";
import specials from "./specials.data";
import "./Specials.css";

export default function Specials() {
  return (
    <section className="specials" aria-labelledby="specials-title">
      <div className="specials__inner container">
        <div className="specials__head">
          <h2 className="specials__title" id="specials-title">This week specials!</h2>
          <Button href="/menu" size="lg">Online Menu</Button>
        </div>

        <ul className="specials__grid">
          {specials.map((item) => (
            <li key={item.id}>
              <SpecialCard {...item} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
