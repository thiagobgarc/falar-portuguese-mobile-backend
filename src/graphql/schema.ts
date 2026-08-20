import { makeExecutableSchema } from '@graphql-tools/schema';
import { mergeTypeDefs, mergeResolvers } from '@graphql-tools/merge';
import { userTypeDefs, userResolvers } from '../modules/user/index.js';

// Base Query/Mutation types that every module's typeDefs extends. GraphQL requires at least
// one field on each, so this exists purely as a scaffold other modules attach to via `extend type`.
const rootTypeDefs = /* GraphQL */ `
  type Query {
    _health: Boolean!
  }

  type Mutation {
    _health: Boolean!
  }
`;

const rootResolvers = {
  Query: { _health: () => true },
  Mutation: { _health: () => true },
};

// Add each module's typeDefs/resolvers here as it moves from stub to implemented.
export const schema = makeExecutableSchema({
  typeDefs: mergeTypeDefs([rootTypeDefs, userTypeDefs]),
  resolvers: mergeResolvers([rootResolvers, userResolvers]),
});
