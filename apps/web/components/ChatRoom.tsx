import axios from 'axios';
import { BACKEND_URL } from '../app/config';
import { ChatRoomClient } from './ChatRoomClient';

async function getChats(roomId: string) {
	try {
		const { data } = await axios.get(`${BACKEND_URL}/chats/${roomId}`);
		return data.messages;
	} catch (error) {
		console.log(error);
	}
}

export async function ChatRoom({ id }: { id: string }) {
	const messages = await getChats(id);
	return <ChatRoomClient id={id} messages={messages}></ChatRoomClient>;
}
