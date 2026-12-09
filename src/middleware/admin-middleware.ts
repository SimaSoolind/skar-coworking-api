// KONTROLLERAR ATT ANVÄNDAREN ÄR ADMIN. (F7)
// Körs efter auth-middleware. Inte admin → 403. Admin → next().
import type { Request, Response, NextFunction } from "express";
import { httpError } from "../utils/http-error.js";
export const adminMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const role: string = res.locals.user.role;
    if (role !== 'Admin') {
        throw httpError(403, 'Bara admin får har behörigheten');
    }
    next();
}