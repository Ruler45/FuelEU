import { ExampleEntity } from '../../../core/domain/exampleEntity';

export async function fetchExample(id: string): Promise<ExampleEntity | null> {
  // placeholder: call your backend API
  const res = await fetch(`/api/examples/${encodeURIComponent(id)}`);
  if (!res.ok) return null;
  return (await res.json()) as ExampleEntity;
}
