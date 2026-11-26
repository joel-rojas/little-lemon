import greekSalad from "./images/greek-salad.jpg";
import bruschetta from "./images/bruschetta.jpg";
import lemonDessert from "./images/lemon-dessert.jpg";

/**
 * Copy is reproduced from the Figma desktop frame verbatim, including the
 * "Bruchetta" spelling in the card title (the body text below it spells it
 * "Bruschetta") and the inconsistent "$ 5.99" / "$ 5.00" price spacing.
 * The mobile frame disagrees on prices and lists a third dish; desktop is
 * the agreed source of truth.
 */
const specials = [
  {
    id: "greek-salad",
    name: "Greek salad",
    price: "$12.99",
    description:
      "The famous greek salad of crispy lettuce, peppers, olives and our Chicago style feta cheese, garnished with crunchy garlic and rosemary croutons.",
    image: greekSalad,
    imageAlt: "A bowl of Greek salad with feta, peppers and olives",
  },
  {
    id: "bruchetta",
    name: "Bruchetta",
    price: "$ 5.99",
    description:
      "Our Bruschetta is made from grilled bread that has been smeared with garlic and seasoned with salt and olive oil.",
    image: bruschetta,
    imageAlt: "Grilled bread topped with chopped tomato and basil",
  },
  {
    id: "lemon-dessert",
    name: "Lemon Dessert",
    price: "$ 5.00",
    description:
      "This comes straight from grandma’s recipe book, every last ingredient has been sourced and is as authentic as can be imagined.",
    image: lemonDessert,
    imageAlt: "A slice of layered lemon cake beside fresh lemons",
  },
];

export default specials;
