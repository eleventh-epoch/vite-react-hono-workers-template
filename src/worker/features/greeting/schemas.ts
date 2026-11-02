import { z } from "zod";

const nameSchema = z.string().trim().min(1).max(100);

export const greetingSchema = z
  .object({ name: z.string() })
  .meta({ ref: "Greeting" });

export const greetingQuerySchema = z.object({
  name: nameSchema.optional(),
});

export const createGreetingBodySchema = z
  .object({ name: nameSchema })
  .meta({ ref: "CreateGreetingBody" });

export const greetingMessageSchema = z
  .object({ message: z.string() })
  .meta({ ref: "GreetingMessage" });
