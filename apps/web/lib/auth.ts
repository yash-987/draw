import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcrypt';
import prisma from '@repo/db/client';
import { JWT_SECRET } from '@repo/backend-common/config';
// import { userInfo } from 'os';
type CredentialsType = {
	email: string;
	password: string;
	name: string;
};
export const authOptions = {
	providers: [
		Credentials({
			name: 'Credentials',
			credentials: {
				email: {
					label: 'Enter email',
					type: 'text',
					placeholder: 'Email',
				},
				password: {
					label: 'Enter Password',
					type: 'password',
					placeholder: 'password',
				},
				name: {
					label: 'Enter name',
					type: 'text',
					placeholder: 'name',
				},
			},

			async authorize(credentials: CredentialsType) {
				const hashedPassword = await bcrypt.hashSync(credentials.password, 10);

				const userExists = await prisma.user.findFirst({
					where: {
						email: credentials?.email,
					},
				});
				if (userExists) {
					const passwordValidation = await bcrypt.compareSync(
						credentials.password,
						userExists.password
					);
					if (passwordValidation) {
						return {
							id: userExists.id,
							name: userExists.name,
							email: userExists.email,
							password: userExists.password,
						};
					}
					return null;
				}

				try {
					const user = await prisma.user.create({
						data: {
							email: credentials.email,
							password: hashedPassword,
							name: credentials.name,
						},
					});
					return {
						id: user.id,
						email: user.email,
						password: user.password,
						name: user.name,
					};
				} catch (error) {
					console.log(error);
				}
				return null;
			},
		}),
	],
	secret: JWT_SECRET || 'yash1234',
	callbacks: {
		async session({ token, session }: any) {
			session.userId = token.sub;
			return session;
		},
	},
};
