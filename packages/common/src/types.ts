import z, { string } from 'zod';

export const CreateUserSchema = z.object({
	username: z.string().min(3).max(20),
	password: z.string(),
	name: z.string(),
});
export const SigninSchema = z.object({
	username: z.string().min(3).max(20),
	password: z.string(),
});

export const CreateRoomSchema = z.object({
	slug: z.string(),
	createdAt: z.date().optional(),
	chats: z.array(z.string()).optional(),
});
