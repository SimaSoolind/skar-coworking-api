// STARTFILEN. Körs först.
// Hämtar den färdiga appen från app.ts och startar servern med app.listen.
import { app } from './app.js';

const port = 3000;

app.listen(port, () => {
  console.log(`servern körs på ${port}`);
});
