export type DomainEvent<TPayload extends Record<string, unknown> = Record<string, unknown>> = {
  id: string;
  type: string;
  version: 1;
  tenantId: string;
  occurredAt: string;
  payload: TPayload;
};

export type DomainEventHandler<TEvent extends DomainEvent = DomainEvent> = (event: TEvent) => void | Promise<void>;

/** Observer pattern: application modules can subscribe without knowing each other. */
export interface EventBus {
  publish(event: DomainEvent): Promise<void>;
  subscribe<TEvent extends DomainEvent>(type: TEvent["type"], handler: DomainEventHandler<TEvent>): () => void;
}

export class InMemoryEventBus implements EventBus {
  private readonly handlers = new Map<string, Set<DomainEventHandler>>();

  async publish(event: DomainEvent): Promise<void> {
    for (const handler of this.handlers.get(event.type) ?? []) await handler(event);
  }

  subscribe<TEvent extends DomainEvent>(type: TEvent["type"], handler: DomainEventHandler<TEvent>): () => void {
    const handlers = this.handlers.get(type) ?? new Set<DomainEventHandler>();
    handlers.add(handler as DomainEventHandler);
    this.handlers.set(type, handlers);
    return () => handlers.delete(handler as DomainEventHandler);
  }
}

export function createDomainEvent<TPayload extends Record<string, unknown>>(
  type: string,
  tenantId: string,
  payload: TPayload,
): DomainEvent<TPayload> {
  return {
    id: crypto.randomUUID(),
    type,
    version: 1,
    tenantId,
    occurredAt: new Date().toISOString(),
    payload,
  };
}
