import con from '../dbConnection.js';


const UpdateConected = async(msg) => {
  const fields = ["lastMessage", "submit", "active", "permission"];
  const keys = [];
  const values = [];
  fields.forEach(field => {
    if (msg[field] !== undefined) {
      keys.push(`${field} = ?`);
      values.push(msg[field]);
    }});
  if (keys.length === 0) {
    return Promise.resolve("No fields to update");
  }
  values.push(msg.id);
  const sql = `
    UPDATE conected
    SET ${keys.join(", ")}
    WHERE id = ?
  `;
  return new Promise((resolve, reject) => {
    con.query(sql, values, (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });
};

const DeleteConected = (conectedId) => {
  return new Promise((resolve, reject) => {
    con.query(`delete from conected where id=?;`,
      [conectedId],
      (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
  });
}
const GetConected = (conversationId) => {
  return new Promise((resolve, reject) => {
    con.query(`select cn.id, u.name, cn.userId, cn.active,cn.submit,cn.permission,u.phone
               from conected cn JOIN users u ON u.id = cn.userId
               where cn.conversationId=?`,
      [conversationId],
      (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
  });
}
const AddConected = (conected) => {
  return new Promise((resolve, reject) => {
    con.query(`
  INSERT INTO conected (conversationId, userId, active, permission,submit)
  SELECT ?, ?, ?, ?,?`,
      [conected.conversationId, conected.userId, conected.active, conected.permission, conected.submit],
      (err, results) => {
        if (err) return reject(err);
        con.query(`SELECT *
                   FROM conversations_with_last_message
                   WHERE conectedId = ?;`,
          [results.insertId],
          (err, [results2]) => {
            if (err) throw reject(err);
            return resolve(results2);
          });
      });
  });
};

export { UpdateConected, AddConected, DeleteConected, GetConected };