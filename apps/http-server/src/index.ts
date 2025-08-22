import express from 'express';
import jwt from 'jsonwebtoken';
import bcrpyt, { hash } from 'bcrypt';
import { JWT_SECRET } from '@repo/backend-common/config';
import prisma from '@repo/db/client';
import {
	SigninSchema,
	CreateUserSchema,
	CreateRoomSchema,
} from '@repo/common/types';
import { authMiddleware } from './middleware';
const app = express();

app.use(express.json());

app.post('/signup', async (req, res) => {
	const result = CreateUserSchema.safeParse(req.body);

	if (!result.success) {
		return res.json({ msg: 'Zod Validation failed' });
	}

	const { username, password, name } = result.data;

	const userExists = await prisma.user.findFirst({
		where: {
			email: username,
		},
	});
	if (userExists) {
		return res.status(403).json({
			message: 'User already exists',
		});
	}
	const hashedPass = bcrpyt.hashSync(password, 10);

	const user = await prisma.user.create({
		data: {
			email: username,
			password: hashedPass,
			name,
		},
	});

	if (!user) {
		return res.status(500).json({ message: 'Internal server error' });
	}

	res.status(200).json({
		id: user.id,
		username: user.email,
		password: user.password,
		name: user.name,
	});
});
app.post('/signin', async (req, res) => {
	const result = SigninSchema.safeParse(req.body);

	if (!result.success) {
		return res.json({ msg: 'Zod Validation failed' });
	}

	const { username, password } = result.data;

	const user = await prisma.user.findFirst({
		where: {
			email: username,
		},
	});

	if (!user) {
		return res.status(403).json({ message: "User doesn't exists" });
	}

	const matchedPass = bcrpyt.compareSync(password, user.password);
	if (!matchedPass) return res.status(403).json({ msg: 'Incorrect password' });

	const token = jwt.sign({ userId: user.id }, JWT_SECRET);

	res.json({
		id: user.id,
		username: user.email,
		password: user.password,
		name: user.name,
		token: token,
	});
});
app.post('/room', authMiddleware, async (req, res) => {
	const result = CreateRoomSchema.safeParse(req.body);
	if (!result.success) {
		return res.json({ msg: 'Zod Validation failed.' });
	}

	const { slug } = result.data;

	// const userExists = await prisma.user.findFirst({
	// 	where: {
	// 		id: adminId,
	// 	},
	// });
	// if (!userExists)
	// 	return res.status(403).json({
	// 		message: "User with this id doesn't exist in the table",
	// 	});
	const roomExists = await prisma.room.findFirst({
		where: {
			slug: slug,
		},
	});

	if (roomExists)
		return res.status(403).json({ message: 'Room already exists' });

	//@ts-ignore
	const userId = req.userId;
	//@ts-ignore
	console.log(req);
	if (!userId) return res.json({ msg: 'no id' });

	console.log(userId);
	const room = await prisma.room.create({
		data: {
			slug,
			adminId: userId,
		},
	});

	if (!room) return res.status(500).json({ message: 'Internal server error' });

	res.status(201).json({
		id: room.id,
		slug: room.slug,
		adminId: room.adminId,
		createdAt: room.createdAt,
	});
});

app.get('/chats/:roomId', async (req, res) => {
	try {
		//@ts-ignore
		// const userId = req.userId;
		const roomId = Number(req.params.roomId);
		console.log(req.params.roomId);

		// if (!userId) return res.status(403).json({ message: 'Unauthorized' });
		// const user = await prisma.user.findFirst({
		// 	where: {
		// 		id: userId,
		// 	},
		// 	include: {
		// 		rooms: true,
		// 	},
		// });

		// if (!user) return res.status(403).json({ message: 'Please login first' });

		// const partOfROom = user.rooms.some((room) => room.id === roomId);
		// if (!partOfROom)
		// 	return res
		// 		.status(403)
		// 		.json({ message: 'You are not a member of the room' });

		const messages = await prisma.chat.findMany({
			where: { roomId },
			orderBy: {
				id: 'desc',
			},
			take: 50,
		});

		if (!messages)
			return res.status(403).json({
				message: 'No messages with in the particular chat',
			});

		res.json({
			messages,
		});
	} catch (e) {
		console.log(e);
		res.json({ messages: [] });
	}
});

app.get('/room/:slug', async function (req, res) {
	const slug = req.params.slug;

	const room = await prisma.room.findFirst({
		where: {
			slug,
		},
	});

	res.json({ room });
});
const port = 3003;
app.listen(port, () => console.log(`server started on port`, port));
