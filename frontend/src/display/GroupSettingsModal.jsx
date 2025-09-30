import React, {useContext, useEffect, useState } from 'react';
import './groupSettingsModal.css';
import { fetchServer } from '../service/server';
import {  FaPlus } from 'react-icons/fa';
import { UserContext } from '../userContext.jsx';

const limit = 20;

export default function GroupSettingsModal({ group, onClose,refreshGroups }) {
   const { currentUser, setCurrentUser } = useContext(UserContext);

  const [groupName, setGroupName] = useState(group.name);
  const [members, setMembers] = useState([group]);
  const [newUserId, setNewUserId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
   const [userList, setUserList] = useState([]);
   const [selectedUsers, setSelectedUsers] = useState([currentUser]);
 
  useEffect(() => {
  
     loadUserConected();

     setGroupName(group.name);
  }, [group]);
  
  const loadUserConected=async()=>{
     const data=await fetchServer(`/conected/${group.conversationId}`);
      setMembers((prev)=>[...data.filter((m,i)=>group.userId!=m.userId),...prev]);
    }
  const updateGroupName = async () => {
    await fetchServer(`/conversation/`,{id:group.conversationId,name:groupName},'put');
    group={...group, name:groupName};
    refreshGroups(group,"update");
  };
  const deleteGroup = async () => {
    if (!window.confirm('בטוח שברצונך למחוק את הקבוצה?')) return;
    await fetchServer(`/conversation/${group.conversationId}`,{},'DELETE');
    refreshGroups(group,"delete");
    onClose();
  };
  const toggleManager = async (id, pre) => {
    await fetchServer(`/conected/`,{id:id,permission:pre} ,'PUT');
    setMembers(members.map((m)=>id==m.id?{...m,permission:pre}:m));
  };
  const getOut = async (id,ac) => {
    await fetchServer(`/conected/`,{id:id,active:ac} ,'PUT');
    setMembers(members.map((m)=>id==m.id?{...m,active:ac}:m));
    refreshMembers();
  };
  const addUserToGroup = async (user) => {
      const res = await fetchServer('/conected', {
        conversationId: group.conversationId,
        userId: user.id,
        permission: false,
        active: true,
        submit:false
      },'post');
      if (res) {
        setMembers([...members,{userId:user.id,name:user.name,id:res.conectedId,phone:user.phone,submit:res.submit,permission:res.permission}]);
      } else {
        alert('שגיאה בהוספת משתמש');
      }
    };
     useEffect(() => {
        const fetchUsers = async () => {
          if (!searchTerm.trim()) {
            setUserList([]);
            return;
          }
          const users = await fetchServer(`/users?phone=${searchTerm}&limit=${limit}`);
          const filtered = users.filter((u) => !members.some((s) => s.userId === u.id));
          setUserList(filtered);
        };
        fetchUsers();
      }, [searchTerm, members]);
      

  return (
    <div className="modal-overlay">
      <div className="group-settings-modal">
        <label>
          שם הקבוצה:
          <input value={groupName} onChange={(e) => setGroupName(e.target.value)} />
        </label>
        <div className="modal-actions">
          <button onClick={updateGroupName}>שמור שינויים</button>
          <button className="danger" onClick={deleteGroup}>מחק קבוצה</button>
          <button onClick={onClose}>סגור</button>
        </div>
        <hr />
         <h2>הוסף חברים לקבוצה: {groupName}</h2>
                    <input
                      type="text"
                      placeholder="הקש מספר פלאפון לחיפוש"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <ul className="user-search-results">
                      {userList.map((user) => (
                        <li key={user.id}>
                          {user.name}  :{user.phone} 
                          <button onClick={() => addUserToGroup(user)}>
                            <FaPlus />
                          </button>
                        </li>
                      ))}
                    </ul>
        <hr />
        <div>
          <h3>משתמשים בקבוצה:</h3>
          <ul className="members-list">
            {members?.filter((m,i)=>m.userId!=group.userId).map((member) => (
              <li key={member.id}>
                     {member.name} – {member.permission ? 'מנהל' : 'משתמש רגיל'}
                     {member.submit==true&&<div >
                     <button onClick={() => toggleManager(member.id, !member.permission)}>
                     {member.permission ? 'הסר מניהול' : 'הפוך למנהל'}
                     </button>
                     <button onClick={() => getOut(member.id,!member.active)}> 
                         {member.active ? 'להוציא מהקבוצה' : ' להחזיר לקבוצה'} 
                         </button>
                     </div>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );}
