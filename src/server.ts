import { io } from './config/socket.js';
import { app } from './app.js';

const port = 3000;

const server = app.listen(port, () => {
  console.log(`servern körs på ${port}`);
});
io.attach(server);