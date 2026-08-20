import { GraphQLError } from 'graphql';
import { z } from 'zod';
import { DomainError } from '../../../shared/kernel/errors.js';
import type { User, UserId } from '../domain/user.js';
import type { GetCurrentUserUseCase } from '../application/use-cases/get-current-user.js';
import type { SignInUseCase } from '../application/use-cases/sign-in.js';
import type { SignUpUseCase } from '../application/use-cases/sign-up.js';

// Structurally typed against the root GraphQLContext rather than importing it directly —
// module-internal code isn't allowed to import from the graphql-root layer (see eslint.config.js),
// so this only names the slice of context this module's resolvers actually use.
interface Context {
  userId: UserId | null;
  userModule: {
    signUp: SignUpUseCase;
    signIn: SignInUseCase;
    getCurrentUser: GetCurrentUserUseCase;
  };
}

const signUpArgsSchema = z.object({
  email: z.string(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  displayName: z.string().min(1, 'Display name is required').max(80),
});

const signInArgsSchema = z.object({
  email: z.string(),
  password: z.string(),
});

function toGraphQLUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    createdAt: user.createdAt.toISOString(),
  };
}

// Domain/application errors carry a stable `code` the client can branch on;
// anything else is an unexpected failure and should surface as a generic 500, not leak internals.
function toGraphQLError(error: unknown): GraphQLError {
  if (error instanceof DomainError) {
    return new GraphQLError(error.message, { extensions: { code: error.code } });
  }
  if (error instanceof z.ZodError) {
    return new GraphQLError(error.issues[0]?.message ?? 'Invalid input', { extensions: { code: 'BAD_USER_INPUT' } });
  }
  throw error;
}

export const resolvers = {
  Query: {
    me: async (_: unknown, __: unknown, context: Context) => {
      const user = await context.userModule.getCurrentUser.execute(context.userId);
      return user ? toGraphQLUser(user) : null;
    },
  },
  Mutation: {
    signUp: async (_: unknown, args: unknown, context: Context) => {
      try {
        const input = signUpArgsSchema.parse(args);
        const result = await context.userModule.signUp.execute(input);
        return { user: toGraphQLUser(result.user), accessToken: result.accessToken };
      } catch (error) {
        throw toGraphQLError(error);
      }
    },
    signIn: async (_: unknown, args: unknown, context: Context) => {
      try {
        const input = signInArgsSchema.parse(args);
        const result = await context.userModule.signIn.execute(input);
        return { user: toGraphQLUser(result.user), accessToken: result.accessToken };
      } catch (error) {
        throw toGraphQLError(error);
      }
    },
  },
};
