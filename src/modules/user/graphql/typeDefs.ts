export const typeDefs = /* GraphQL */ `
  type User {
    id: ID!
    email: String!
    displayName: String!
    createdAt: String!
  }

  type AuthPayload {
    user: User!
    accessToken: String!
  }

  extend type Query {
    me: User
  }

  extend type Mutation {
    signUp(email: String!, password: String!, displayName: String!): AuthPayload!
    signIn(email: String!, password: String!): AuthPayload!
  }
`;
