import React from 'react';
import {useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../userContext';
import { io } from 'socket.io-client';
import './groupList.css';
import ConfirmDialog from './ConfirmDialog'
import GroupSettingsModal from './GroupSettingsModal';
import { FaCog, FaTrash } from 'react-icons/fa';
import { fetchServer } from '../service/server';

const limit = 10;

export default function GroupList({ newGroup,onSelectGroup }) {
  const { currentUser, setCurrentUser } = useContext(UserContext);
  const [conversations, setConversations] = useState([]);
  const [currentConv, setCurrentConv] = useState(0); 
  const [isLoading, setIsLoading] = useState(false); 
  const [finishConv, setFinishConv] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [settingsModalGroup,setSettingsModalGroup]=useState(null);
  
useEffect(()=>{
  if(newGroup){
    setConversations([...conversations,newGroup]);
    }
},[newGroup]);

   useEffect(() => {
    if (!finishConv && (currentConv) * limit >= conversations.length) {
      fetchConv();
    }
  }, [currentConv]);

  const fetchConv = async () => {
    setIsLoading(true);
    const data = await fetchServer(
      `/conversation?userId=${currentUser.id}&_start=${currentConv * limit}&_limit=${limit}`
    );
    console.log(data);
    if (data?.length > 0) {
      setConversations((convs) => [...convs, ...data]);
      if (data.length < limit) {
        setFinishConv(true); // אם קיבלנו פחות מ-limit, כנראה שאין יותר תמונות
      }
    }
    setIsLoading(false);
  };
   const selectGroup=(group)=>{
     if(group.submit){
        onSelectGroup(group)
     }else{
       setShowDialog(group.conectedId);
     }
   }
   const dialogSelect=async(ans)=>{
      if(ans){
        const data = await fetchServer( `/conected/`,{id:showDialog,submit:true
        },'PUT');
        setConversations(conversations.map((g)=>showDialog==g.conectedId?{...g,submit:true}:g));
      }
      if(ans==false){
        alert(showDialog);
        const data = await fetchServer( `/conected/${showDialog}`,{},'DELETE');
        setConversations(prev => prev.filter((group, i) => group.conectedId !== showDialog)); 
       }
      setShowDialog(false);
   }
   const refreshGroups=(ngroup,func)=>{
    func=='update'?
    setConversations(conversations.map((g)=>ngroup.conectedId==g.conectedId?{...g,...ngroup}:g))
    :setConversations(prev=>prev.filter((c,i)=>c.conectedId!=ngroup.conectedId))
  }
  return (
    <div>
      {(!isLoading) && <ul>
        {conversations?.filter((x, i) => i >= currentConv * limit && i < (currentConv + 1) * limit).map((group) => (
         <li key={group.conversationId}>
            <button onClick={() => selectGroup(group)} className={`conversation ${group.submit ? 'submit' : 'notSubmit'}`}>{group.name}
              <p className='content'>{group.content}</p>
            </button>
            {group.permission ? (
             <button onClick={() => setSettingsModalGroup(group)}>
             <FaCog />
             </button>
              ): (
                <button onClick={() => setShowDialog(group.conectedId)}>
                  <FaTrash />
                </button>
              )}
          </li>
        ))}
      </ul>}
       {showDialog!=false && (
        <ConfirmDialog
          onConfirm={()=>dialogSelect(true)}
          onDelete={()=>dialogSelect(false)}
          onClose={()=>dialogSelect(null)}
        />
      )}
      {settingsModalGroup && (
     <GroupSettingsModal
    group={settingsModalGroup}
    onClose={() => setSettingsModalGroup(null)}
    refreshGroups={(group,func)=>refreshGroups(group,func)} // או הפונקציה שלך
        //refreshGroups={loadConversations} // או הפונקציה שלך
     />
     )}
    </div>
  );
}

// import React from 'react';
// import {useContext, useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { UserContext } from '../userContext';
// import { io } from 'socket.io-client';
// import './groupList.css';
// import ConfirmDialog from './ConfirmDialog'
// import GroupSettingsModal from './GroupSettingsModal';
// import { FaCog, FaTrash } from 'react-icons/fa';
// import { fetchServer } from '../service/server';

// const limit = 10;

// export default function GroupList({ newGroup,onSelectGroup }) {
//   const { currentUser, setCurrentUser } = useContext(UserContext);
//   const [conversations, setConversations] = useState([]);
//   const [currentConv, setCurrentConv] = useState(0); 
//   const [isLoading, setIsLoading] = useState(false); 
//   const [finishConv, setFinishConv] = useState(false);
//   const [showDialog, setShowDialog] = useState(false);
//   const [settingsModalGroup,setSettingsModalGroup]=useState(null);
  
// useEffect(()=>{
//   if(newGroup){
//     setConversations([...conversations,newGroup]);
//     }
// },[newGroup]);

//    useEffect(() => {
//     if (!finishConv && (currentConv) * limit >= conversations.length) {
//       fetchConv();
//     }
//   }, [currentConv]);

//   const fetchConv = async () => {
//     setIsLoading(true);
//     const data = await fetchServer(
//       `/conversation?userId=${currentUser.id}&_start=${currentConv * limit}&_limit=${limit}`
//     );
//     console.log(data);
//     if (data?.length > 0) {
//       setConversations((convs) => [...convs, ...data]);
//       if (data.length < limit) {
//         setFinishConv(true); // אם קיבלנו פחות מ-limit, כנראה שאין יותר תמונות
//       }
//     }
//     setIsLoading(false);
//   };
//    const selectGroup=(group)=>{
//      if(group.submit){
//         onSelectGroup(group)
//      }else{
//        setShowDialog(group.conectedId);
//      }
//    }
//    const dialogSelect=async(ans)=>{
//       if(ans){
//         const data = await fetchServer( `/conected/`,{id:showDialog,submit:true
//         },'PUT');
//         setConversations(conversations.map((g)=>showDialog==g.conectedId?{...g,submit:true}:g));
//       }
//       if(ans==false){
//         alert(showDialog);
//         const data = await fetchServer( `/conected/${showDialog}`,{},'DELETE');
//         setConversations(prev => prev.filter((group, i) => group.conectedId !== showDialog)); 
//        }
//       setShowDialog(false);
//    }
//    const refreshGroups=(ngroup,func)=>{
//     func=='update'?
//     setConversations(conversations.map((g)=>ngroup.conectedId==g.conectedId?{...g,...ngroup}:g))
//     :setConversations(prev=>prev.filter((c,i)=>c.conectedId!=ngroup.conectedId))
//   }
//   return (
//     <div>
//       {(!isLoading) && <ul>
//         {conversations?.filter((x, i) => i >= currentConv * limit && i < (currentConv + 1) * limit).map((group) => (
//          <li key={group.conversationId}>
//             <button onClick={() => selectGroup(group)} className={`conversation ${group.submit ? 'submit' : 'notSubmit'}`}>{group.name}
//               <p className='content'>{group.content}</p>
//             </button>
//             {group.permission ? (
//              <button onClick={() => setSettingsModalGroup(group)}>
//              <FaCog />
//              </button>
//               ): (
//                 <button onClick={() => setShowDialog(group.conectedId)}>
//                   <FaTrash />
//                 </button>
//               )}
//           </li>
//         ))}
//       </ul>}
//        {showDialog!=false && (
//         <ConfirmDialog
//           onConfirm={()=>dialogSelect(true)}
//           onDelete={()=>dialogSelect(false)}
//           onClose={()=>dialogSelect(null)}
//         />
//       )}
//       {settingsModalGroup && (
//      <GroupSettingsModal
//     group={settingsModalGroup}
//     onClose={() => setSettingsModalGroup(null)}
//     refreshGroups={(group,func)=>refreshGroups(group,func)} // או הפונקציה שלך
//         //refreshGroups={loadConversations} // או הפונקציה שלך
//      />
//      )}
//     </div>
//   );
// }