'use client';

import { useEffect, useState } from 'react';
import { useSocket } from '../hooks/useSocket';
import { json } from 'stream/consumers';

export function ChatRoomClient({
	messages,
	id,
}: {
	messages: { message: string }[];
	id: string;
}) {
	const [chats, setChats] = useState(messages);
	const { socket, loading } = useSocket();
	const [currentMessage, setCurrentMessage] = useState('');
	useEffect(() => {
		if (socket && !loading) {
			socket.send(
				JSON.stringify({
					type: 'join_room',
					roomId: id,
				})
			);

			socket.onmessage = (event) => {
				const parsedData = JSON.parse(event.data);
				if (parsedData.type === 'chat') {
					setChats((c) => [...c, { message: parsedData.message }]);
				}
			};
		}
		return () => {
			socket?.close();
		};
	}, [socket, loading, id]);

	return (
		<div>
			{chats.map((c) => (
				<div>{c.message}</div>
			))}
			<input
				className="outline rounded-md p-2"
				type="text"
				value={currentMessage}
				onChange={(e) => {
					setCurrentMessage(e.target.value);
				}}
			/>
			<button
				className="px-4 py-2 bg-blue-600 text-white rounded-lg m-2"
				onClick={() => {
					socket?.send(
						JSON.stringify({
							type: 'chat',
							roomId: id,
							message: currentMessage,
						})
					);

					setCurrentMessage('');
				}}
			>
				Send message
			</button>
		</div>
	);
}
