import con from '../dbConnection.js';
const AddMessage = (message) => {
  return new Promise((resolve, reject) => {
    con.query(`
      INSERT INTO message (conectedId, content, typeId, dateSend)
      VALUES (?, ?, ?, NOW())`,
      [message.conectedId, message.content, message.typeId],
      (err, insertResult) => {
        if (err) return reject(err);
        con.query(`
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
          WHERE m.id = ?`,
          [insertResult.insertId],
          (err, [resultRows]) => {
            if (err) throw reject(err);
            return resolve(resultRows);
          });
      });
  });
};

const DeleteMessage = (messageId) => {
  return new Promise((resolve, reject) => {
    con.query(`UPDATE message SET status = 'נמחקה' WHERE id = ?;`,
      [messageId],
      (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
  });
}
const UpdateMessage = (msg) => {
  return new Promise((resolve, reject) => {
    con.query(`
      UPDATE message
      SET content = ? ,typeId=?, status='נערכה'
      WHERE id = ?`,
      [ msg.content, msg.type, msg.id],
      (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
  });
}
export { AddMessage,DeleteMessage,UpdateMessage};