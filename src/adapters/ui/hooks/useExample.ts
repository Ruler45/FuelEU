import { useState, useEffect } from 'react';
import { ExampleEntity } from '../../../core/domain/exampleEntity';

// Inbound port consumer hook: the UI calls the app-level use case via an injected adapter.
// Here we keep it minimal and mock data for now.

export function useExample(id: string) {
  const [example, setExample] = useState<ExampleEntity | null>(null);

  useEffect(() => {
  // placeholder: real implementation would call an inbound port provided by the app layer
  setExample({ id, name: 'Demo example' } as any);
  }, [id]);

  return example;
}
