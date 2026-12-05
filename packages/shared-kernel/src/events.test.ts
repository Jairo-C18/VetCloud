import { describe, expect, it } from "vitest";
import { InMemoryEventBus, createDomainEvent } from "./events";

describe("domain event bus", () => {
  it("notifies observers subscribed to an event type", async () => {
    const bus = new InMemoryEventBus();
    const received: string[] = [];
    bus.subscribe("demo.created", (event) => { received.push(String(event.payload.name)); });
    await bus.publish(createDomainEvent("demo.created", "tenant-1", { name: "VetCloud" }));
    expect(received).toEqual(["VetCloud"]);
  });
});
