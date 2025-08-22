'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function Home() {
	const [roomId, setRoomId] = useState('');
	const router = useRouter();
	return (
		<div className="flex justify-center items-center w-screen h-screen ">
			<div className="flex flex-col gap-4">
				<input
					className="outline-1 p-2 rounded-md"
					type="text "
					placeholder="Room id"
					value={roomId}
					onChange={(e) => setRoomId(e.target.value)}
				/>
				<button
					className="px-4 py-2 bg-blue-500 text-white rounded-md"
					onClick={() => {
						router.push(`/room/${roomId}`);
					}}
				>
					Join room
				</button>
			</div>
		</div>
	);
}
