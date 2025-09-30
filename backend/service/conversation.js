import con from '../dbConnection.js';
import {AddConected} from '../service/conected.js';

const GetConversations = ( userId,limit,offset) => {
    return new Promise((resolve, reject) => {
      console.log(userId,limit,offset);
      con.query(`SELECT *
                 FROM conversations_with_last_message
                 WHERE userId = ?
                 ORDER BY dateSend IS NULL, dateSend DESC
                 LIMIT ? OFFSET ?;`,
          [userId,limit,offset],
          (err, results) => {
              if (err) throw reject(err);
              return resolve(results);
          });
  });
};
const UpdateConversations = (conversation) => {
    return new Promise((resolve, reject) => {
      con.query(`UPDATE convesation
      SET name=?
      WHERE id = ?`,
          [conversation.name,conversation.id],
          (err, results) => {
              if (err) throw reject(err);
              return resolve(results);
          });
  });
};
const DeleteConversations = (conversationId) => {
    return new Promise((resolve, reject) => {
      con.query(` delete from convesation where id=?;`,
          [conversationId],
          (err, results) => {
              if (err) throw reject(err);
              return resolve(results);
          });
  });
};
const GetConversation = (id, before, limit) => {
  return new Promise((resolve, reject) => {
    const whereBefore = before ? 'm.dateSend < ?' : 'm.dateSend < NOW()';
    const sql = `
      SELECT 
        m.id AS messageId,
        m.content,
        m.dateSend,
        m.status,
        ct.type AS contentType,
        u.id AS userId,
        u.name AS userName
      FROM message m
      JOIN conected c ON m.conectedId = c.id
      JOIN users u ON c.userId = u.id
      JOIN contentType ct ON m.typeId = ct.id
      WHERE c.conversationId = ? AND ${whereBefore} AND c.active=true
      ORDER BY m.dateSend DESC
      LIMIT ?
    `;
    let beforeFormatted;
    if( before){
      const date = new Date(before);
      date.setHours(date.getHours() +3);
      beforeFormatted= date.toISOString().slice(0, 19).replace('T', ' ');
     }
      else beforeFormatted = null;
      console.log(beforeFormatted,"beforeFormatted");
    const params = before ? [id, beforeFormatted, limit] : [id, limit];
    
    con.query(sql, params, (err, results) => {
      if (err) return reject(err);
      console.log(results);
      resolve(results);
    });
  });
};
const AddConversation = (conversation) => {
  return new Promise((resolve, reject) => {
    con.query(`
      INSERT INTO convesation (name, userId)
      VALUES (?,?)`,
      [conversation.name, conversation.userId],
      async(err, results) => {
        if (err) return reject(err);
        console.log({ conversationId: results.insertId,userId: conversation.userId, active: true, permission: true ,submit:true});
        const c=await AddConected({ conversationId: results.insertId,userId: conversation.userId, active: true, permission: true ,submit:true});
        console.log(c);
         return resolve(c)
      }
    )
  }
)};

export { GetConversations, GetConversation, AddConversation,UpdateConversations,DeleteConversations};