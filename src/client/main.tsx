import React from 'react';
import { createRoot } from 'react-dom/client';
import ExampleCard, { ExampleDTO } from '../adapters/ui/ExampleCard';

const App = () => {
  const example: ExampleDTO = { id: '1', name: 'Demo Example' };
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">FuelEU App (Demo)</h1>
      <ExampleCard example={example} />
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
