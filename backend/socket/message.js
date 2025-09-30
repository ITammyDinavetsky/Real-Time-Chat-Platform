import http  from 'http';
import { Server } from 'socket.io';

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // כתובת פרונט React בפיתוח
    methods: ["GET", "POST"]
  }
});