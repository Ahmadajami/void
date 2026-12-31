import type { RequestHandler } from './$types';
import { logout } from '../../logout.server.js';

export const POST: RequestHandler = (event) => logout(event, 'admin');
