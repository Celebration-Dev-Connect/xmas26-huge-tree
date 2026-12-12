import { pgTable, primaryKey, text } from 'drizzle-orm/pg-core';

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
