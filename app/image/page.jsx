import React from 'react';

export default function GameCard({
  name = 'Inferno Beast',
  hp = 70,
  typeIcon = '⚡',
  energyType = 'Fire',
  imageUrl = 'https://via.placeholder.com/300x180.png?text=🔥Inferno+Beast',
  number = 'NO. 025',
  species = 'Flame Beast',
  height = '5\'7"',
  weight = '200 lbs',
  attackName = 'Blazing Fury',
  attackCost = ['🔥', '🔥'],
  attackDamage = '90+',
  attackEffect = 'If this card was powered up last turn, it deals 40 more damage.',
  weakness = '💧 ×2',
  resistance = '🌿 -20',
  retreat = 2,
  flavorText = 'A savage creature born in the lava pits, bursting with unrelenting rage.',
  illustrator = 'Rohan Garg',
  setNumber = '001/150'
}) {
  return (
    <div className="w-[340px] h-[480px] rounded-xl shadow-lg border-[6px] border-yellow-400 bg-gradient-to-br from-yellow-100 to-yellow-300 p-2 font-sans text-black flex flex-col">
      
      {/* Top bar */}
      <div className="flex justify-between items-start px-2 text-lg font-bold">
        <span>Basic {name}</span>
        <div className="flex items-center gap-1">
          <span className="text-red-500 font-extrabold">HP {hp}</span>
          <span className="text-xl">{typeIcon}</span>
        </div>
      </div>

      {/* Image */}
      <div className="w-full h-[180px] bg-white border border-gray-300 rounded mt-1 overflow-hidden">
        <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
      </div>

      {/* Pokémon info line */}
      <div className="text-xs italic text-gray-700 px-2 mt-1">
        {number} {species} Pokémon. HT: {height} WT: {weight}
      </div>

      {/* Attack section */}
      <div className="border-t border-b border-gray-400 my-2 py-2 px-2 bg-white/60 rounded-sm">
        <div className="flex justify-between">
          <div className="flex gap-1 text-xl">
            {attackCost.map((e, i) => (
              <span key={i}>{e}</span>
            ))}
            <span className="ml-2 font-bold">{attackName}</span>
          </div>
          <span className="font-bold text-lg">{attackDamage}</span>
        </div>
        <div className="text-xs mt-1">{attackEffect}</div>
      </div>

      {/* Bottom strip */}
      <div className="flex justify-between items-center text-xs px-2 mt-1">
        <div>
          Weakness: <b>{weakness}</b><br />
          Resistance: <b>{resistance}</b><br />
          Retreat: {'🔘'.repeat(retreat)}
        </div>
      </div>

      {/* Flavor Text */}
      <div className="mt-1 text-[10px] italic text-gray-700 px-2">
        {flavorText}
      </div>

      {/* Footer */}
      <div className="text-[9px] text-gray-600 mt-auto flex justify-between px-2 pt-2 border-t border-gray-300">
        <span>Illus. {illustrator}</span>
        <span>{setNumber}</span>
      </div>
    </div>
  );
}
