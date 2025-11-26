// Port defining repository operations for Examples.
// Core defines the interface (abstract) that outbound adapters implement.

import { ExampleEntity, ExampleId } from "../domain/exampleEntity";

export interface ExampleRepositoryPort {
  findById(id: ExampleId): Promise<ExampleEntity | null>;
  save(entity: ExampleEntity): Promise<void>;
}
