// FÅNGAR ALLA FEL på ett ställe. (SAL:F5)
// Skickar ett enkelt felmeddelande till klienten och loggar detaljerna i terminalen.

import type { Request, Response, NextFunction } from "express";

//Fångar alla fel, 4 parametrar= express vet att det är felhanterare
export const errorHandler = (error: Error & { status?: number }, req: Request, res: Response, next: NextFunction) =>{
    // visa hela felet i terminalen
    console.error(error.message);
    // skicka ett enkelt svar till användaren
    res.status(error.status ?? 500).json({error: error.status ? error.message : 'Något gick fel'});
}
