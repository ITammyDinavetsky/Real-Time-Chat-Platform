import { AddMessage,DeleteMessage, UpdateMessage} from "../service/message.js";
 
const AddMessageControl=async(req, res) =>{
    try {
        const data = await AddMessage(req.body);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
};

const DeleteMessageControl=async(req,res)=>{
   try {
        console.log(req.params.id)
        const data =await DeleteMessage(req.params.id);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
}

const UpdateMessageControl = async(req, res) => {
    try {
        console.log(req.body);
        const data =await UpdateMessage(req.body);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
}
export {AddMessageControl,DeleteMessageControl,UpdateMessageControl};