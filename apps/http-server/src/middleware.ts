import { JWT_SECRET } from '@repo/backend-common/config';
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
declare module 'express' {
	interface Request {
		userId?: string;
	}
}
export const authMiddleware = async (
	req: Request,
	res: Response,
	next: NextFunction
) => {
	let auth = req.headers.authorization;

	if (auth && auth.startsWith('Bearer ')) {
		try {
			const token = auth.split(' ')[1] ?? '';

			const decoded = jwt.verify(token, JWT_SECRET);
			if (!decoded) {
				return;
			}
			if (typeof decoded === 'string') return null;

			req.userId = decoded.userId;

			next();
		} catch (error) {
			res.status(403).json({ message: 'Unauthorized' });
		}
	} else {
		res.status(400).json({ message: 'Not Logged In' });
	}
};
