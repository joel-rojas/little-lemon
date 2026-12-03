import diningRoom from "./images/dining-room.jpg";
import chef from "./images/chef.jpg";
import "./About.css";

export default function About() {
  return (
    <section className="about" id="about" aria-label="About Little Lemon">
      <div className="about__inner container">
        <div className="about__copy">
          <div className="about__heading">
            <h2 className="about__title" id="about-title">Little Lemon</h2>
            <p className="about__city">Chicago</p>
          </div>
          <p className="about__text">
            Every recipe on our menu started in a family kitchen and has been
            cooked, argued over and refined across three generations before it
            ever reached a plate of ours. The twist is in the details: older
            techniques, brighter produce, and whatever the Chicago seasons hand
            us that week. Charred vegetables, good olive oil, plenty of citrus,
            and bread worth lingering over. Come hungry and stay a while.
          </p>
        </div>

        <div className="about__photos">
          <img
            className="about__photo about__photo--back"
            src={diningRoom}
            alt="The sunlit Little Lemon dining room, tables set for service"
            width="272"
            height="336"
            loading="lazy"
          />
          <img
            className="about__photo about__photo--front"
            src={chef}
            alt="A Little Lemon chef plating a dish in the kitchen"
            width="268"
            height="336"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
