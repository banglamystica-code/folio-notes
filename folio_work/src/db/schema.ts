import {pgTable,uuid,jsonb} from 'drizzle-orm/pg-core';
export const workspaces=pgTable('workspaces',{id:uuid('id').primaryKey(),data:jsonb('data').notNull()});