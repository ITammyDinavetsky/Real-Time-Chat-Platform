import express from 'express';
import usersRoute from './routes/users.js';
import conversationRoute from './routes/conversation.js';
import messageRoute from './routes/message.js';
import conectedRoute from './routes/conected.js';
import cors from'cors';

const app = express();
const port = 3000;
app.use(cors());
app.use(express.json()); 

 app.use('/users', usersRoute);
 app.use('/conversation', conversationRoute);
app.use('/message', messageRoute);
app.use('/conected', conectedRoute);
app.get('/', (req, res) => {
  res.send('שלום מהשרת ב-Express!');
});

app.listen(port, () => {
  console.log("runing");
});

export default app;