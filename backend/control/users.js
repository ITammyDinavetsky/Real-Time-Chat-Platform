import { GetUser,GetUsers,AddUser,DeleteUser,UpdateUser } from "../service/users.js";


const GetUsersControl = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit, 10);
        const phone = req.query.phone;
        const data = await GetUsers(phone,limit);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }

};
const GetUserControl = async (req, res) => {
  try {
    const {phone } = req.body;
      const data = await GetUser( phone);
      res.json(data)
  }
  catch {
      res.status(400).send('שגיאה');
  }
};
const AddUserControl=async(req,res)=>{
    try{
      const data = await AddUser(req.body);
      res.json(data)
    }
    catch{
              res.status(400).send('שגיאה');
    }
};
const DeleteUserControl = async(req, res) => {
    try {
        const data =await DeleteUser(req.params.id);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
}
const UpdateUserControl = async(req, res) => {
    try {
        const data =await UpdateUser(req.body);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
}

export { GetUserControl ,GetUsersControl,AddUserControl,DeleteUserControl ,UpdateUserControl};