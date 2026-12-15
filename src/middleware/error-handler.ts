// FÅNGAR ALLA FEL på ett ställe.
import type { Request, Response, NextFunction } from "express";

export const errorHandler = (error: Error & { status?: number; type?: string }, req: Request, res: Response, next: NextFunction) =>{
    const status = error.status ?? 500;
    let message = error.message;
    if ( error.type === 'entity.parse.failed'){
        message = 'Ogiltig JSON'
        }
    if (status === 500) {
        message = 'Något gick fel';
    }
    console.error('Fel:', status, message);
    res.status (status ).json({error: message });
}
