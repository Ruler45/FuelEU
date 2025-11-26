import React from 'react';

// UI component accepts a simple DTO rather than a full domain entity.
export type ExampleDTO = { id: string; name: string };

export default function ExampleCard({ example }: { example: ExampleDTO }) {
  return (
    <div className="p-4 rounded shadow-sm bg-white">
      <h3 className="text-lg font-semibold">{example.name}</h3>
      <p className="text-sm text-gray-500">ID: {example.id}</p>
    </div>
  );
}
