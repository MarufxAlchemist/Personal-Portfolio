// The supplied artwork, served unmodified from client/public/art.
// Width and height are the files' real pixel sizes (used to reserve space and avoid layout shift).

export const art = {
  knight: {
    src: "/art/knight.jpg",
    width: 707,
    height: 736,
    alt: "A knight in dark plate armour kneels with his head bowed, both hands resting on the hilt of a long sword.",
  },
  ship: {
    src: "/art/ship-storm.jpg",
    width: 736,
    height: 1102,
    alt: "Oil painting of a tall sailing ship driving through heavy green seas under a storm sky lit with gold.",
    caption: "A ship in a storm, oil on canvas",
  },
  painter: {
    src: "/art/painter-skull.jpg",
    width: 236,
    height: 330,
    alt: "A bearded painter holding a brush turns towards the viewer while a skeleton plays the violin behind his shoulder.",
    caption: "Arnold Böcklin, Self-Portrait with Death Playing the Fiddle, 1872",
  },
  bust: {
    src: "/art/kintsugi-bust.jpg",
    width: 736,
    height: 1308,
    alt: "Engraved drawing of a classical marble bust on black, its cracks filled with gold in the kintsugi manner.",
    caption: "Classical bust mended with gold",
  },
  mona: {
    src: "/art/mona-lisa.jpg",
    width: 397,
    height: 596,
    alt: "The Mona Lisa: a woman with folded hands and a faint smile in front of a hazy, winding landscape.",
    caption: "Leonardo da Vinci, Mona Lisa, c. 1503–1519",
  },
  fresco: {
    src: "/art/fresco-hands.jpg",
    width: 736,
    height: 1307,
    alt: "",
    caption: "Baroque ceiling of clouds and celestial figures",
  },
  creation: {
    src: "/art/creation-of-adam.jpg",
    width: 600,
    height: 350,
    alt: "Michelangelo's Creation of Adam: Adam reclines on the left and reaches towards God, whose finger almost touches his.",
    caption: "Michelangelo, The Creation of Adam, c. 1508–1512",
  },
} as const;
