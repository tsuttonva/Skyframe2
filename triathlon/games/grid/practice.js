// The testers' set (#test). Never used for the daily race.
// tiles: solution order, row by row. Tiles 1, 2 and 6 are the starters.
// tray: the other six, in the order players see them.
// alsoFits: other rows (r0-r2) or columns (c0-c2) a player could fairly argue for.
//   The checker proves there is still only one full solution.
const g = (rows, cols, tiles, tray, alsoFits = {}) => ({ rows, cols, tiles, tray, alsoFits });

export const puzzles = [
  g(['Jobs', 'Vehicles', 'Tools of the trade'], ['Hospital', 'Airport', 'Farm'],
    ['Surgeon', 'Pilot', 'Farmer', 'Ambulance', 'Jumbo jet', 'Tractor', 'Stethoscope', 'Boarding pass', 'Pitchfork'],
    ['Pitchfork', 'Ambulance', 'Boarding pass', 'Farmer', 'Stethoscope', 'Jumbo jet'], { Tractor: ['r2'] }),
  g(['Where you play', 'What you hit with', 'Big moments'], ['Baseball', 'Golf', 'Ice hockey'],
    ['Diamond', 'Fairway', 'Rink', 'Bat', 'Club', 'Stick', 'Home run', 'Hole in one', 'Hat trick'],
    ['Club', 'Hat trick', 'Rink', 'Home run', 'Bat', 'Hole in one'], { Club: ['r0'] }),
  g(['Food', 'Characters', 'Special objects'], ['Cinderella', 'Snow White', 'Jack and the Beanstalk'],
    ['Pumpkin', 'Apple', 'Beans', 'Fairy godmother', 'Dwarf', 'Giant', 'Glass slipper', 'Magic mirror', 'Golden harp'],
    ['Magic mirror', 'Beans', 'Glass slipper', 'Dwarf', 'Golden harp', 'Fairy godmother'], { Pumpkin: ['r2'], Apple: ['r2'], Beans: ['r2'] }),
  g(['Food', 'Sports', 'Around the house'], ['Round', 'Long and thin', 'Square'],
    ['Pancake', 'Spaghetti', 'Ravioli', 'Frisbee', 'Javelin', 'Boxing ring', 'Dinner plate', 'Broom', 'Sticky note'],
    ['Broom', 'Frisbee', 'Sticky note', 'Ravioli', 'Javelin', 'Dinner plate'], { Frisbee: ['r2'] }),
  g(['Villains', 'Famous objects', 'Loyal friends'], ['Star Wars', 'Harry Potter', 'The Wizard of Oz'],
    ['Darth Vader', 'Voldemort', 'Wicked Witch', 'Lightsaber', 'Wand', 'Ruby slippers', 'Chewbacca', 'Hagrid', 'Scarecrow'],
    ['Wand', 'Scarecrow', 'Wicked Witch', 'Chewbacca', 'Lightsaber', 'Hagrid'], { 'Wicked Witch': ['c1'], Wand: ['c2'] }),
  g(['Body', 'Food and drink', 'Party things'], ['Things you blow', 'Things you break', 'Things you shake'],
    ['Nose', 'Heart', 'Hands', 'Hot soup', 'Bread', 'Cocktail', 'Birthday candles', 'Piñata', 'Maracas'],
    ['Bread', 'Maracas', 'Hands', 'Birthday candles', 'Hot soup', 'Piñata'], { Nose: ['c1'], Hands: ['c1'], Piñata: ['c2'] }),
  g(['Musicians', 'Athletes', 'Fictional characters'], ['First name Harry', 'First name Michael', 'First name Tom'],
    ['Styles', 'Jackson', 'Petty', 'Kane', 'Phelps', 'Brady', 'Potter', 'Corleone', 'Sawyer'],
    ['Potter', 'Phelps', 'Petty', 'Sawyer', 'Kane', 'Corleone'], { Kane: ['r2'] }),

  g(['Animals', 'Food', 'Sports and games'], ['Black and white', 'Orange', 'Green'],
    ['Penguin', 'Goldfish', 'Frog', 'Oreo', 'Carrot', 'Broccoli', 'Soccer ball', 'Basketball', 'Pool table'],
    ['Basketball', 'Oreo', 'Frog', 'Pool table', 'Carrot', 'Soccer ball'], { Goldfish: ['r1'] }),
  g(['Animals', 'Vehicles', 'Forces of nature'], ['Sea', 'Sky', 'Snow'],
    ['Whale', 'Eagle', 'Polar bear', 'Submarine', 'Helicopter', 'Snowmobile', 'Tsunami', 'Lightning', 'Avalanche'],
    ['Lightning', 'Submarine', 'Avalanche', 'Polar bear', 'Tsunami', 'Helicopter'], { 'Polar bear': ['c0'] }),
  g(['Landmarks', 'Clothing', 'Brands'], ['Italy', 'Japan', 'France'],
    ['Colosseum', 'Mount Fuji', 'Eiffel Tower', 'Toga', 'Kimono', 'Beret', 'Ferrari', 'Nintendo', 'Chanel'],
    ['Nintendo', 'Toga', 'Chanel', 'Eiffel Tower', 'Ferrari', 'Kimono'], { Chanel: ['r1'] }),
  g(['Characters', 'Candy', 'Decorations'], ['Christmas', 'Halloween', "Valentine's Day"],
    ['Rudolph', 'Dracula', 'Cupid', 'Candy cane', 'Candy corn', 'Conversation hearts', 'Mistletoe', 'Cobweb', 'Roses'],
    ['Mistletoe', 'Candy corn', 'Roses', 'Cupid', 'Cobweb', 'Candy cane'], { Cupid: ['c0', 'r2'], 'Candy cane': ['r2'], Mistletoe: ['c2'] }),
  g(['Animals', 'Plants', 'Household objects'], ['Sharp', 'Fluffy', 'Smelly'],
    ['Porcupine', 'Sheep', 'Skunk', 'Cactus', 'Cotton', 'Garlic', 'Steak knife', 'Pillow', 'Trash can'],
    ['Pillow', 'Cactus', 'Trash can', 'Skunk', 'Steak knife', 'Cotton'], { Skunk: ['c1'], Cotton: ['r2'], Sheep: ['c2'] }),
  g(['Food', 'Body', 'Objects'], ['Things you crack', 'Things you roll', 'Things you pick'],
    ['Egg', 'Dough', 'Strawberries', 'Knuckles', 'Eyes', 'Nose', 'Safe', 'Dice', 'Lock'],
    ['Dice', 'Knuckles', 'Lock', 'Strawberries', 'Safe', 'Eyes'], { Lock: ['c0'] }),
  g(['Body', 'Sky and weather', 'Around the house'], ['Add BALL', 'Add STORM', 'Add LIGHT'],
    ['Eye', 'Brain', 'Head', 'Snow', 'Thunder', 'Moon', 'Basket', 'Dust', 'Candle'],
    ['Dust', 'Snow', 'Candle', 'Head', 'Basket', 'Thunder'], { Snow: ['c1'] }),
];
