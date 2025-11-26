// Application use-case: coordinates domain entities and ports.

import { ExampleRepositoryPort } from "../ports/exampleRepositoryPort";
import { ExampleEntity } from "../domain/exampleEntity";

export class ExampleUseCase {
  constructor(private repository: ExampleRepositoryPort) {}

  async createExample(name: string) {
    const entity = new ExampleEntity(Date.now().toString(), name);
    await this.repository.save(entity);
    return entity;
  }

  async renameExample(id: string, newName: string) {
    const entity = await this.repository.findById(id);
    if (!entity) throw new Error('Not found');
    entity.rename(newName);
    await this.repository.save(entity);
    return entity;
  }
}
