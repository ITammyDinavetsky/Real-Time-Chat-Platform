import express from 'express';
import path from 'path';
import fs from 'fs';
import http from 'http';  
import { Server } from 'socket.io';
import app from './app.js';
import { AddMessage } from './service/message.js';
import { UpdateConected } from './service/conected.js';

// הגדרת נתיב תקיית השמע באופן מלא
const AUDIO_DIR = path.join(process.cwd(), 'audioMessages');

// אם התיקייה לא קיימת, ליצור אותה
if (!fs.existsSync(AUDIO_DIR)) {
  fs.mkdirSync(AUDIO_DIR);
}

// עכשיו אפשר להגיש אותה כסטטית!
app.use('/audioMessages', express.static(AUDIO_DIR));

const server = http.createServer(app); 
const io = new Server(server, {
  cors: {
    origin: "*", 
  }
});

io.on('connection', (socket) => {
  socket.on('joinConversation', (conversationId) => {
    socket.join(conversationId);
  });

  socket.on('sendMessage', async (msg) => {
    if (msg.typeId === 4 && msg.content?.startsWith("data:audio")) {
      try {
        const base64Data = msg.content.split(',')[1];
        const filename = `audio_${Date.now()}.webm`;
        const filepath = path.join(AUDIO_DIR, filename);

        fs.writeFileSync(filepath, Buffer.from(base64Data, 'base64'));

        msg.content = `/audioMessages/${filename}`;
      } catch (error) {
        return;
      }
    }
    const newMsg = await AddMessage(msg);
    io.to(msg.conversationId).emit('newMessageInChat', newMsg);
  });

  socket.on('leaveConversation', async (conectedId, lastMessage) => {
    const msg = { id: conectedId, lastMessage };
    await UpdateConected(msg);
  });

  socket.on('disconnect', () => {});
});

server.listen(3003, () => {
  console.log("Server running on port 3003");
});
// import http from 'http';  
// import { Server } from 'socket.io';
// import app from './app.js';
// import { AddMessage } from './service/message.js';
// import { UpdateConected } from './service/conected.js';
// import fs from 'fs';
// import path from 'path';
// import express from 'express';

// app.use('/audioMessages', express.static(AUDIO_DIR));

// const server = http.createServer(app); 
// const io = new Server(server, {
//   cors: {
//     origin: "*", 
//   }
// });

// // מוודאים שתיקיית קבצי השמע קיימת
// const AUDIO_DIR = path.join( 'audioMessages');
// if (!fs.existsSync(AUDIO_DIR)) fs.mkdirSync(AUDIO_DIR);

// // מגישים את התיקייה כסטטי דרך app
// import express from 'express';

// io.on('connection', (socket) => {

//   socket.on('joinConversation', (conversationId) => {
//     socket.join(conversationId);
//   });

//   socket.on('sendMessage', async (msg) => {
//     if (msg.typeId === 4 && msg.content?.startsWith("data:audio")) {

//       try {
//         const base64Data = msg.content.split(',')[1];
//         const filename = `audio_${Date.now()}.webm`;
//         const filepath = path.join(AUDIO_DIR, filename);
//         // שמירה לקובץ
//         fs.writeFileSync(filepath, Buffer.from(base64Data, 'base64'));
//         // שינוי התוכן לכתובת של הקובץ
//         msg.content = `/audioMessages/${filename}`;
//       } catch (error) {
//         console.error('Error saving audio file:', error);
//         return;
//       }
//     }
//     console.error('Error saving audio file:', "ggggggg");
//     const newMsg = await AddMessage(msg);
//     io.to(msg.conversationId).emit('newMessageInChat', newMsg);
//   });

//   socket.on('leaveConversation', async (conectedId, lastMessage) => {
//     const msg = { id: conectedId, lastMessage: lastMessage };
//     const conversation = await UpdateConected(msg);
//   });

//   socket.on('disconnect', () => {
//   });
// });

// server.listen(3003, () => {
//   console.log(" Server running on port 3003");
// });

// import http from 'http';  
// import { Server } from 'socket.io';
// import app from './app.js';
// import { AddMessage } from './service/message.js';
// import { UpdateConected } from './service/conected.js';
// import fs from 'fs';
// import path from 'path';
// import express from 'express';

// const server = http.createServer(app); 
// const io = new Server(server, {
//   cors: {
//     origin: "*", 
//   }
// });

// // מוודאים שתיקיית קבצי השמע קיימת
// const AUDIO_DIR = path.join(process.cwd(), 'audioMessages');

// if (!fs.existsSync(AUDIO_DIR)) fs.mkdirSync(AUDIO_DIR);
// app.use('/audioMessages', express.static(AUDIO_DIR));
// io.on('connection', (socket) => {
//   socket.on('joinConversation', (conversationId) => {
//     socket.join(conversationId);
//   });

//   socket.on('sendMessage', async (msg) => {
//     if (msg.typeId === 4 && msg.content?.startsWith("data:audio")) {
//       try {
//         const base64Data = msg.content.split(',')[1];
//        const filename = `audio_${Date.now()}.webm`;
//         const filepath = path.join(AUDIO_DIR, filename);
        
//         fs.writeFileSync(filepath, Buffer.from(base64Data, 'base64'));
//         msg.content = `/audioMessages/${filename}`;
//         console.log(msg.content);
//       } catch (error) {
//         return;
//       }
//     }

//     console.log(msg);
//     // הוספת הודעה למסד
//     const newMsg = await AddMessage(msg);
//     io.to(msg.conversationId).emit('newMessageInChat', newMsg);
//   });

//   socket.on('leaveConversation', async (conectedId, lastMessage) => {
//     const msg = { id: conectedId, lastMessage: lastMessage };
//     const conversation = await UpdateConected(msg);
//   });

//   socket.on('disconnect', () => {
//   });
// });

// server.listen(3003, () => {
//   console.log(" Server running on port 3003");
// });





// import http from 'http';  
// import { Server } from 'socket.io';
// import app from './app.js';
// import { AddMessage } from './service/message.js';
// import { UpdateConected } from './service/conected.js';
// const server = http.createServer(app); 
// const io = new Server(server, {
//   cors: {
//     origin: "*", 
   
//   }
// });

// io.on('connection', (socket) => {
//   console.log('משתמש התחבר');

  
//   socket.on('joinConversation', (conversationId) => {
//     console.log('משתמש הצטרפ לחדר',conversationId);
//     socket.join(conversationId);
//   });

 
//   socket.on('sendMessage', async (msg) => {
//     console.log('משתמש שלח הודעה',msg);
//     const newMsg=await AddMessage(msg);
//     console.log(newMsg);
//     io.to(msg.conversationId).emit('newMessageInChat',newMsg);

//     // // עדכון רשימת הקבוצות (הודעה אחרונה)
//     // io.emit('updateLastMessage', {
//     //   conversationId:newMsg.conversationId,
//     //   content: newMsg.content,
//     //   userName: newMsg.userName,
//     //   status: newMsg.status
//     // });
//   });
  
//   socket.on('leaveConversation', async (conectedId,lastMessage) => {
//     console.log('משתמש עזב את הקבוצה',conectedId,"kkl",lastMessage);
//     const msg={id:conectedId,lastMessage:lastMessage};
//     console.log(msg);
//     const conversation=await UpdateConected({'id':conectedId,'lastMessage':lastMessage});
//     console.log(conversation);
    
//   });
// });


// server.listen(3003, () => {
//   console.log("Server running on port 3003");
// });