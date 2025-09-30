import { GetConversations , GetConversation, AddConversation,UpdateConversations,DeleteConversations} from "../service/conversation.js";

const GetConversationsControl = async (req, res) => {
  try {
    const userId = req.query.userId;
    const start = parseInt(req.query._start, 10); 
    const limit = parseInt(req.query._limit, 10); 
    if (!userId || isNaN(start) || isNaN(limit)) {
       res.status(400).send( 'Missing or invalid parameters' );
       }
      const data = await GetConversations( userId,limit,start);
      res.json(data)
  }
  catch {
      res.status(400).send('שגיאה');
  }
};


const GetConversationControl = async (req, res) => {
    try {
         const before = req.query.before; 
    const limit = parseInt(req.query.limit, 10); 
    if (isNaN(limit)) {
      res.status(400).send('Missing or invalid limit parameter');
}
const validBefore = before && !isNaN(Date.parse(before)) ? before : null;
console.log(validBefore);
        const data = await GetConversation(req.params.id,validBefore,limit);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
};

const AddConversationControl = async(req, res) => {
    try {
        console.log(req.body);
        const data =await AddConversation(req.body);
        console.log(data);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
};
const UpdateConversationControl = async(req, res) => {
    try {
        console.log(req.body);
        const data =await UpdateConversations(req.body);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
};
const DeleteConversationControl = async(req, res) => {
    try {
        console.log(req.params.id);
        const data =await DeleteConversations(req.params.id);
        res.json(data)
    }
    catch {
        res.status(400).send('שגיאה');
    }
};
export { GetConversationsControl , GetConversationControl ,AddConversationControl,UpdateConversationControl,DeleteConversationControl};