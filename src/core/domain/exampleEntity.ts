// Domain entity: represents a core business object with rules and invariants.
// Keep domain logic here; no framework or I/O.

export type ExampleId = string;

export class ExampleEntity {
  constructor(public id: ExampleId, public name: string) {}

  // Domain rule example
  rename(newName: string) {
    if (!newName || newName.trim().length === 0) {
      throw new Error('Name cannot be empty');
    }
    this.name = newName.trim();
  }
}
