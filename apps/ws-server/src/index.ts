import { WebSocket, WebSocketServer } from 'ws';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '@repo/backend-common/config';
import prisma from '@repo/db/client';
const wss = new WebSocketServer({ port: 8080 }, () =>
	console.log('server started on port 8080')
);

interface User {
	userId: string;
	ws: WebSocket;
	rooms: string[];
}

interface parsedData {
	type: string;
	roomId: number;
	message?: string;
}
const users: User[] = [];
function checkUser(token: string): string | null {
	try {
		const decoded = jwt.verify(token, JWT_SECRET);

		if (typeof decoded === 'string') {
			return null;
		}
		if (!decoded || !decoded.userId) {
			return null;
		}
		return decoded.userId;
	} catch (error) {
		return null;
	}
}
wss.on('connection', (ws, request) => {
	console.log('user connected');
	const url = request.url;

	if (!url) {
		return;
	}
	const queryParams = new URLSearchParams(url?.split('?')[1]);
	const token = queryParams.get('token') ?? '';

	const userId = checkUser(token);
	if (userId === null) {
		ws.close();
		return null;
	}

	users.push({
		userId,
		rooms: [],
		ws,
	});
	ws.on('message', async function (data) {
		const parsedData = JSON.parse(data as unknown as string);

		if (parsedData.type === 'join_room') {
			const user = users.find((x) => x.ws === ws);
			const roomId = parsedData.roomId;
			user?.rooms.push(roomId);
			ws.send(`joined room ${parsedData.roomId} successfully`);
			await prisma.user.update({
				where: {
					id: userId,
				},
				data: {
					rooms: {
						connect: { id: roomId },
					},
				},
			});
		}

		if (parsedData.type === 'leave_room') {
			const user = users.find((x) => x.ws === ws);
			if (!user) return;
			user.rooms = user?.rooms.filter((x) => x === parsedData.roomId);
		}
		if (parsedData.type === 'chat') {
			const roomId = parsedData.roomId;
			const message = parsedData.message;

			await prisma.chat.create({
				data: {
					userId,
					message,
					roomId: roomId,
				},
			});
			users.forEach((user) => {
				if (user.rooms.includes(roomId)) {
					user.ws.send(JSON.stringify(parsedData));
				}
			});
		}
	});
});
