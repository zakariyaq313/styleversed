/**
 * What each event means: what people usually wear there, and anything worth knowing (canvas S1d).
 * Shown beside the events on "Where are you going?". Each text condenses that event's section and
 * profile in docs/reports/Menswear events weather and looks.md; nothing here is ours. "No
 * particular event" has none: it goes straight on.
 */
export const EVENT_GUIDE: Readonly<Record<string, string>> = {
  office:
    'A shirt or sweater with chinos or formal trousers, and leather shoes or clean leather sneakers. A jacket is optional. Navy, grey, light blue and earthy colours are the safe ground.',
  client:
    'Dress as smartly as your client, or a little more. Wear a jacket: a blazer works as well as a suit. Add a formal shirt and leather shoes, and keep it to one quiet colour at most.',
  interview:
    'A navy or charcoal suit, a white or light blue shirt and dark leather shoes. Some workplaces ask for less, but too formal is safer than too casual. No jeans, no sneakers, nothing loud.',
  creative:
    'Everyday clothes, kept clean: a plain T-shirt, polo or sweater, dark jeans or chinos, and simple sneakers. If you want a layer, a chore jacket fits in better than a blazer.',
  wedding:
    'A suit and tie, but the colours follow the time of day. By day: lighter suits and brown shoes. By evening: darker suits and black shoes. Never a white or cream jacket, and nothing that upstages the couple.',
  party:
    'A jacket, and richer colours than the office: burgundy, forest green, chocolate. A tie is optional, a sweater can replace the shirt, and loafers are the classic shoe. Avoid looking like you came straight from work.',
  dinner:
    'Go a little smarter than the place needs. A casual shirt or sweater, chinos or dark jeans, and loafers or boots. A soft blazer is welcome. Only a very smart place needs a suit.',
  friends:
    'The most relaxed of the social events. Jeans or dark chinos, a T-shirt or casual shirt, and clean sneakers or boots, with a casual jacket if you like. Darker colours suit the evening. A suit is too much.',
  family:
    'Neat but relaxed: a casual shirt or sweater, chinos, and loafers, boots or leather sneakers. Richer colours suit the cold months, lighter ones the summer. A suit is too much, joggers too little.',
  weekend:
    'Comfort first: a T-shirt or sweatshirt, jeans and sneakers, with a light jacket if you need one. Any wash of denim works, and so do lighter colours.',
  travel:
    'Comfort, and layers for cold cabins. A T-shirt or sweater under a light jacket, dark jeans or chinos that hide a spill, and sneakers or slip-on shoes. Linen creases quickly.',
  home: 'Whatever is comfortable: a T-shirt or sweatshirt with joggers or shorts. For a video call, a polo or casual shirt is an easy step up.',
};
