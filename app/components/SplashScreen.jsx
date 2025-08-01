'use client';

// This component takes one prop: onContinue, which is a function to call when the screen is clicked.
export default function SplashScreen({ onContinue }) {
  return (
    // The whole div is clickable
    <div
      className="fixed inset-0 bg-game-bg flex flex-col justify-center items-center cursor-pointer animate-fade-in-up"
      onClick={onContinue}
    >
      <h1
        className="text-6xl md:text-7xl font-press-start text-primary drop-shadow-[0_5px_15px_rgba(233,69,96,0.4)] animate-subtle-bob"
      >
        Chainmon
      </h1>

      <p className="mt-24 font-press-start text-lg text-text-light animate-pulse">
        Click anywhere to continue
      </p>
    </div>
  );
}