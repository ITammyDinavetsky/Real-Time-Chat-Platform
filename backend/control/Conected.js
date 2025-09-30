import {AddConected,UpdateConected,DeleteConected,GetConected} from '../service/conected.js';

const AddConectedController = async(req, res) => {
    try {
        const data =await AddConected(req.body);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
};

const UpdateConectedController = async(req, res) => {
    try {
        const data =await UpdateConected(req.body);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
}

const DeleteConectedController = async(req, res) => {
    try {
        console.log(req.params.id)
        const data =await DeleteConected(req.params.id);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
}
const GetConectedController = async(req, res) => {
    try {
        const data =await GetConected(req.params.conversationId);
        console.log(data);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
}
export { AddConectedController ,UpdateConectedController,DeleteConectedController,GetConectedController};