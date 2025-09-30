import React, { useContext, useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { fetchServer } from '../service/server';
import './chatWindow.css';
import { UserContext } from '../userContext';

const limit = 10;
const Url='http://localhost:3003'
export default function ChatWindow({ group }) {
  const { currentUser } = useContext(UserContext);
  const [messages, setMessages] = useState([]);
  const [data, setData] = useState('');
  const [lastDate, setLastDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const socket = useRef(null);
  const lastMessageIdRef = useRef(null);
  const wrapperRef = useRef();

  // להקלטת שמע
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const [audioChunks, setAudioChunks] = useState([]);
  const [audioURL, setAudioURL] = useState(null);

  useEffect(() => {
    if (!group) return;

    socket.current = io('http://localhost:3003');
    setHasMore(true);
    setMessages([]);
    setData('');
    setLoading(false);
    setLastDate(null);

    socket.current.emit('joinConversation', group.conversationId);
    socket.current.on('newMessageInChat', (msg) => {
      setMessages((prev) => [msg, ...prev]);
      lastMessageIdRef.current = msg.messageId;
    });

    return () => {
      socket.current.emit('leaveConversation', group.conectedId, lastMessageIdRef.current);
      socket.current.off('newMessageInChat');
      socket.current.disconnect();
    };
  }, [group]);

  useEffect(() => {
    if (group && lastDate === null) {
      loadMessages();
    }
  }, [group]);

  const loadMessages = async () => {
    setLoading(true);
    const response = await fetchServer(
      `/conversation/${group.conversationId}?before=${lastDate ?? ''}&limit=${limit}`
    );

    if (response.length !== 0) {
      if (!lastDate){ lastMessageIdRef.current = response[0].messageId; }
        setMessages((prev) => [...prev, ...response]);
      if (response.length > 0) {
        setLastDate(response[response.length - 1].dateSend);
      }
    }
    if (response.length < limit) setHasMore(false);
    setLoading(false);
  };

  const handleSend = () => {
    if (!data.trim()) return;
    const msg = {
      conversationId: group.conversationId,
      conectedId: group.conectedId,
      content: data,
      typeId: 1, // טקסט
    };
    socket.current.emit('sendMessage', msg);
    setData('');
  };

  // --- פונקציות הקלטה ---

  const startRecording = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("המכשיר שלך לא תומך בהקלטת שמע");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      setAudioChunks([]);

      mediaRecorder.ondataavailable = (event) => {
        setAudioChunks((prev) => [...prev, event.data]);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);

        // המרת ה-blob ל-base64 לשליחה
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64data = reader.result;
          sendAudioMessage(base64data);
        };
      };
      mediaRecorder.start();
      setRecording(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("לא ניתן לגשת למיקרופון");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const sendAudioMessage = (base64Audio) => {
    const msg = {
      conversationId: group.conversationId,
      conectedId: group.conectedId,
      content: base64Audio,
      typeId: 4, // סוג הודעה: קולית
    };
    socket.current.emit('sendMessage', msg);
    setAudioURL(null);
  };

  // --- סיום פונקציות הקלטה ---

  // פונקציות עריכה ומחיקה (כמו שהיו)

  const handleEdit = async (msg) => {
    if (msg.contentType !== 'text') return; // עריכה רק לטקסט
    const newContent = prompt('ערוך את ההודעה:', msg.content);
    if (newContent && newContent !== msg.content) {
      await fetchServer(`/message/`, {
        id: msg.messageId,
        type: 1,
        content: newContent,
      }, 'put');
      setMessages((prev) =>
        prev.map((m) => (m.messageId === msg.messageId ? { ...m, content: newContent } : m))
      );
    }
  };

  const handleDelete = async (msg) => {
    if (window.confirm('האם למחוק את ההודעה?')) {
      await fetchServer(`/message/${msg.messageId}`, {}, 'delete');
      setMessages((prev) =>
        prev.map((m) => (m.messageId === msg.messageId ? { ...m, status: 'נמחקה' } : m))
      );
    }
  };

  const onScroll = () => {
    const scrollTop = wrapperRef.current.scrollTop;
    if (scrollTop <= 30 && !loading && hasMore) {
      const previousHeight = wrapperRef.current.scrollHeight;
      loadMessages().then(() => {
        const newHeight = wrapperRef.current.scrollHeight;
        wrapperRef.current.scrollTop = newHeight - previousHeight;
      });
    }
  };

  if (!group) return <div>בחר קבוצה כדי לראות את השיחה</div>;

  return (
    <div className="chat-container">
      <div className="messages-wrapper" ref={wrapperRef} onScroll={onScroll}>
        {loading && <div className="loading">טוען הודעות...</div>}
        {messages.length === 0 && <div className="no-messages">לא נמצאו הודעות</div>}

        {messages.map((msg) => {
          const isOwn = currentUser?.id === msg.userId;
          const isDeleted = msg.status === 'נמחקה';

          return (
            <div
              key={msg.messageId}
              className={`message-bubble ${isOwn ? 'own' : 'other'}`}
            >
              {isOwn && !isDeleted && (
                <div className="message-actions">
                  {msg.contentType === 'text' && <button onClick={() => handleEdit(msg)}>✏️</button>}
                  <button onClick={() => handleDelete(msg)}>🗑️</button>
                </div>
              )}
              <div className="message-date">
                {new Date(msg.dateSend).toLocaleString("he-IL")}
              </div>
              {currentUser?.id !== msg.userId && (
                <div className="message-sender">{msg.userName}</div>
              )}
              <div className="message-content">
                {console.log(msg.content)}
                {isDeleted ? (
                  'הודעה זו נמחקה'
                ) : msg.contentType === 'audio' ? (
                  
                  <audio controls src={Url+msg.content} />

                ) : (
                  msg.content
                )}                 <div> {msg.content}</div>

              </div>
            </div>
          );
        })}

      </div>

      <div className="message-input-bar">
        <input
          value={data}
          onChange={(e) => setData(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="הקלד הודעה..."
          disabled={recording}
        />
        <button onClick={handleSend} disabled={recording}>שלח</button>

        {/* כפתור הקלטה */}
        {!recording ? (
          <button
            className="audio-button"
            title="התחל הקלטה"
            onClick={startRecording}
            type="button"
          >
            🎤
          </button>
        ) : (
          <button
            className="audio-button recording"
            title="עצור הקלטה ושלח"
            onClick={stopRecording}
            type="button"
          >
            ⏹️
          </button>
        )}
      </div>
    </div>
  );
}





// import React, { useContext, useState, useEffect, useRef } from 'react';
// import { io } from 'socket.io-client';
// import { fetchServer } from '../service/server';
// import './chatWindow.css';
// import { UserContext } from '../userContext';


// const limit = 10;

// export default function ChatWindow({ group }) {
//   const { currentUser, setCurrentUser } = useContext(UserContext);
//   const [messages, setMessages] = useState([]);
//   const [data, setData] = useState('');
//   const [lastDate, setLastDate] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [hasMore, setHasMore] = useState(true);
//   const socket = useRef(null); 
//   const lastMessageIdRef = useRef(null);
//   const topRef = useRef();
//   const endRef = useRef();
//   const wrapperRef = useRef();


//   useEffect(() => {
//     if (!group) return;

//     socket.current = io('http://localhost:3003');
//     setHasMore(true);
//     setMessages([]);
//     setData('');
//     setLoading(false);
//     setLastDate(null);
//     socket.current.emit('joinConversation', group.conversationId);
//     socket.current.on('newMessageInChat', (msg) => {

//       setMessages((prev) => [msg, ...prev]);
//       lastMessageIdRef.current = msg.messageId;
      
//     });

//     return () => {
//       console.log('מנתקת עם ההודעה האחרונה:', group.conectedId);
//       socket.current.emit('leaveConversation', group.conectedId, lastMessageIdRef.current);
//       socket.current.off('newMessageInChat');
//       socket.current.disconnect();
//     };
//   }, [group]);

  
//   useEffect(() => {
//     if (group && lastDate === null) {
//       loadMessages();
//     }
//   }, [group]);

//   const loadMessages = async () => {
//     setLoading(true);
//     console.log(lastDate);
//     const response = await fetchServer(
//       `/conversation/${group.conversationId}?before=${lastDate ?? ''}&limit=${limit}`
//     );
//     console.log(`/conversation/${group.conversationId}?before=${lastDate ?? ''}&limit=${limit}`)
//     console.log(response);
//     if (response.length !== 0) {
//       if (!lastDate) lastMessageIdRef.current = response[0].messageId;
//       setMessages((prev) => [ ...prev,...response]);
//       if (response.length > 0) {
//         setLastDate(response[response.length - 1].dateSend);
//       }
//     }
//     if (response.length < limit) setHasMore(false);
//     setLoading(false);
//   };

//   const handleSend = () => {
//     if (!data.trim()) return;
//     const msg = {
//       conversationId: group.conversationId,
//       conectedId: group.conectedId,
//       content: data,
//       typeId: 1,
//     };
//     socket.current.emit('sendMessage', msg);
//     setData('');  
//   };

  
// const onScroll = () => {
//   const scrollTop = wrapperRef.current.scrollTop;
//   if (scrollTop <= 30 && !loading && hasMore) {
//     const previousHeight = wrapperRef.current.scrollHeight;
//     loadMessages().then(() => {
//       const newHeight = wrapperRef.current.scrollHeight;
//       wrapperRef.current.scrollTop = newHeight - previousHeight;
//     });
//   }
// };

//   const handleEdit = async (msg) => {
//     const newContent = prompt('ערוך את ההודעה:', msg.content);
//     if (newContent && newContent !== msg.content) {
      
//       const updated = await fetchServer(`/message/`, {id:msg.messageId,type:1, content: newContent }, 'put');
//       setMessages((prev) =>
//         prev.map((m) => (m.messageId === msg.messageId ? { ...m, content: newContent } : m))
//       );
//     }
//   };

//   const handleDelete = async (msg) => {
//     if (window.confirm('האם למחוק את ההודעה?')) {
//       await fetchServer(`/message/${msg.messageId}`, {}, 'delete');
//       setMessages((prev) =>
//         prev.map((m) => (m.messageId === msg.messageId ? { ...m, status: 'נמחקה' } : m))
//       );
//     }
//   };

//   if (!group) return <div>בחר קבוצה כדי לראות את השיחה</div>;

//   return (
//     <div className="chat-container">
//       <div className="messages-wrapper" style={{ overflowY: 'scroll' }} ref={wrapperRef} onScroll={onScroll}>
//         <div ref={topRef}></div>

//         {loading && <div className="loading">טוען הודעות...</div>}
//         {messages.length === 0 && <div className="no-messages">לא נמצאו הודעות</div>}
//         {messages.map((msg) => {
//           const isDeleted = msg.status === 'נמחקה';
//           const content = isDeleted ? 'הודעה זו נמחקה' : msg.content;
//           const isOwn = currentUser?.id === msg.userId;

//           return (
//             <div
//               key={msg.messageId}
//               className={`message-bubble ${isOwn ? 'own' : 'other'}`}
//             >
//               {isOwn && !isDeleted && (
//                 <div className="message-actions">
//                   <button onClick={() => handleEdit(msg)} title="ערוך">✏️</button>
//                   <button onClick={() => handleDelete(msg)} title="מחק">🗑️</button>
//                 </div>
//               )}

//               <div className="message-date">
//                 {new Date(msg.dateSend).toLocaleString("he-IL")}
//               </div>
//               {currentUser?.id !== msg.userId && (
//                 <div className="message-sender">{msg.userName}</div>
//               )}
//               <div className="message-content">{content}</div>
//             </div>
//           );
//         })}
//         <div ref={endRef}></div>
//       </div>
//       <div className="message-input-bar">
//         <input
//           value={data}
//           onChange={(e) => setData(e.target.value)}
//           onKeyDown={(e) => e.key === 'Enter' && handleSend()}
//           placeholder="הקלד הודעה..."
//         />
//         <button onClick={handleSend}>שלח</button>
//       </div>
//     </div>
//   );
// }

