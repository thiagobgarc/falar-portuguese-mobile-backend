import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { schema } from './graphql/schema.js';
import { createContextBuilder } from './graphql/context.js';
import { getDb } from './shared/db/pool.js';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

const server = new ApolloServer({ schema });
const context = createContextBuilder(getDb(), { jwtSecret: requireEnv('JWT_SECRET') });

const { url } = await startStandaloneServer(server, {
  context,
  listen: { port: Number(process.env.PORT ?? 4000) },
});

console.log(`falar-backend ready at ${url}`);
