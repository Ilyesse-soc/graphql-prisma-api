import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import express from 'express';
import { graphqlHTTP } from 'express-graphql';
import { buildSchema } from 'graphql';

dotenv.config();

const schema = buildSchema(`
  type User {
    id: ID!
    name: String!
    email: String!
    posts: [Post!]!
    comments: [Comment!]!
  }

  type Post {
    id: ID!
    title: String!
    content: String!
    author: User!
    authorId: ID!
    comments: [Comment!]!
  }

  type Comment {
    id: ID!
    content: String!
    post: Post!
    postId: ID!
    author: User!
    authorId: ID!
  }

  type Query {
    users: [User!]!
    user(id: ID!): User
    posts: [Post!]!
    post(id: ID!): Post
    comments: [Comment!]!
  }

  type Mutation {
    createUser(name: String!, email: String!): User!
    createPost(title: String!, content: String!, authorId: ID!): Post!
    createComment(content: String!, postId: ID!, authorId: ID!): Comment!
  }
`);

const prisma = new PrismaClient();

const root = {
  users: async () => {
    return prisma.user.findMany({ include: { posts: true, comments: true } });
  },
  user: async ({ id }) => {
    return prisma.user.findUnique({ where: { id: Number(id) }, include: { posts: true, comments: true } });
  },
  posts: async () => {
    return prisma.post.findMany({ include: { author: true, comments: true } });
  },
  post: async ({ id }) => {
    return prisma.post.findUnique({ where: { id: Number(id) }, include: { author: true, comments: true } });
  },
  comments: async () => {
    return prisma.comment.findMany({ include: { post: true, author: true } });
  },
  createUser: async ({ name, email }) => {
    return prisma.user.create({ data: { name, email } });
  },
  createPost: async ({ title, content, authorId }) => {
    return prisma.post.create({ data: { title, content, authorId: Number(authorId) }, include: { author: true, comments: true } });
  },
  createComment: async ({ content, postId, authorId }) => {
    return prisma.comment.create({ data: { content, postId: Number(postId), authorId: Number(authorId) }, include: { post: true, author: true } });
  }
};

const app = express();

app.use('/graphql', graphqlHTTP({ schema, rootValue: root, graphiql: true }));

const PORT = 4000;

app.listen(PORT, () => {
  console.log(`GraphQL API ready at http://localhost:${PORT}/graphql`);
});
