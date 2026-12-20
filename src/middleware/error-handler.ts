// FÅNGAR ALLA FEL på ett ställe.
import type { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger.js';

export const errorHandler = (
  error: Error & { status?: number; type?: string; expose?: boolean },
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const status = error.status ?? 500;
  let message = error.message;
  if (error.type === 'entity.parse.failed') {
    message = 'Ogiltig JSON';
  }
  if (status === 500 || error.expose === false) {
    message = 'Något gick fel';
  }
  logger.error(status + ' ' + message);
  res.status(status).json({ error: message });
};
