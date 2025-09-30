import con from '../dbConnection.js';

const GetUsers = (phone,limit) => {
    return new Promise((resolve, reject) => {
      
        con.query('SELECT id,name,phone FROM users where  phone like ? and active=true limit ? ',[`${phone}%`,limit],
            (err, results) => {
                console.log(err,results);
                if (err) return reject(err);
                return resolve(results);
            });
    });
};

const GetUser = (phone) => {
    return new Promise((resolve, reject) => {
      con.query('SELECT * FROM users where phone =? and active=true', [phone],
          (err, results) => {
              if (err) throw reject(err);
              return resolve(results);
          });
  });
};

const AddUser = (user) => {
    return new Promise((resolve, reject) => {
      const {name, phone,email}=user;
      con.query('INSERT INTO users (name, phone,email,active) VALUES (?, ?,?,true)', [name, phone,email], (err,results) => {
        if (err) reject(err);
              return resolve({...user,id:results.insertId});
      });
    });
};
const DeleteUser = (userId) => {
    return new Promise((resolve, reject) => {
      con.query('UPDATE users SET active = false WHERE id = ?', [userId], (err,results) => {
        if (err) reject(err);
              return resolve(results);
      });
    });
};
const UpdateUser = (user) => {
    return new Promise((resolve, reject) => {
    
      con.query(`UPDATE users 
        SET name=?, phone=?,email=?
        WHERE id = ?`,
          [user.name, user.phone,user.email,user.id],
           (err,results) => {
        if (err) reject(err);
              return resolve(results);
      });
    });
};


export { GetUser, GetUsers,AddUser,DeleteUser ,UpdateUser};