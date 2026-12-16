const SUIT_NAMES: Record<string, string> = {
  S: "spaði",
  H: "hjarta",
  D: "tígull",
  C: "lauf",
};

export default function Card({
  rank = "",
  suit = "",
  faceUp,
}: {
  rank?: string;
  suit?: string;
  faceUp: boolean;
}) {
  const imagePath = faceUp ? `/cards/${rank}${suit}.png` : `/cards/BACK.png`;
  const label = faceUp ? `${SUIT_NAMES[suit] ?? suit} ${rank}` : "Spil á hvolfi";

  return <img className="card" src={imagePath} alt={label} width={185} height={283} />;
}
