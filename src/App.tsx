import React from "react";
import StarBackground from "./components/StarBackground";

function App() {
  return (
    <div className="relative h-screen flex items-center justify-center text-white">
      <StarBackground />
      <h1 className="z-10 text-5xl font-bold drop-shadow-lg">
        Bienvenue dans les étoiles 🌌
      </h1>
    </div>
  );
}

export default App;
