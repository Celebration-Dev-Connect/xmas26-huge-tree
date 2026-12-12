import { pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core';

export const journal = pgTable('journal', {
  person: text().notNull(),
  item: text().notNull(),
  value: text().notNull()
}, t=>[primaryKey({columns:[t.person,t.item]})]);

export const care = pgTable('care', {
  ref: text().primaryKey(),
  person: text().notNull(),
  owner: text(),
  due: text(),
  status: text().notNull()
});

// Store only the digest of the random cookie, never the credential itself.
export const sessions = pgTable('practice_sessions', {
  digest: text().primaryKey(),
  person: text().notNull(),
  expires: timestamp({withTimezone:true}).notNull()
});

// Independent of practice profiles. Each round has a different visitor digest.
export const lights = pgTable('village_lights', {
  circle: text().notNull(),
  visitor: text().notNull(),
  choice: text().notNull()
}, t=>[primaryKey({columns:[t.circle,t.visitor]})]);
