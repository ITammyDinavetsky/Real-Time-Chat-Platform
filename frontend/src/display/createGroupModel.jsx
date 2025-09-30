import React, {useContext, useEffect, useState } from 'react';
import './createGroupModel.css';
import { fetchServer } from '../service/server';
import { FaTimes, FaPlus } from 'react-icons/fa';
import { UserContext } from '../userContext.jsx';

const limit = 20;

export default function CreateGroupModal({ onClose, onCreated }) {
  const { currentUser, setCurrentUser } = useContext(UserContext);
  const [step, setStep] = useState(1); 
  const [groupName, setGroupName] = useState('');
  const [groupId, setGroupId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [userList, setUserList] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState( [currentUser]);

 
  useEffect(() => {
    const fetchUsers = async () => {
      if (!searchTerm.trim()) {
        setUserList([]);
        return;
      }
      const users = await fetchServer(`/users?phone=${searchTerm}&limit=${limit}`);
      const filtered = users.filter((u) => !selectedUsers.some((s) => s.id === u.id));
      setUserList(filtered);
    };
    fetchUsers();
  }, [searchTerm, selectedUsers]);

  const handleCreateGroupName = async () => {
    if (!groupName.trim()) {
      alert('יש להזין שם קבוצה');
      return;
    }
    
    const res = await fetchServer('/conversation', {userId: currentUser.id, name: groupName },'post');
    if (res) {
      console.log(res);
      onCreated(res);
      setGroupId(res.conversationId);
      setStep(2);
    } else {
      alert('שגיאה ביצירת הקבוצה');
    }};

  const addUserToGroup = async (user) => {
    const res = await fetchServer('/conected', {
      conversationId: groupId,
      userId: user.id,
      permission: false,
      active: true,
      submit:false
    },'post');
    if (res) {
      setSelectedUsers([...selectedUsers,user ]);    
    } else {
      alert('שגיאה בהוספת משתמש');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <button className="close-button" onClick={onClose}>
          <FaTimes />
        </button>
        {step === 1 && (
          <>
            <h2>יצירת קבוצה חדשה</h2>
            <input
              type="text"
              placeholder="שם הקבוצה"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
            <button className="create-button" onClick={handleCreateGroupName}>
              המשך
            </button>
          </>
        )}
        {step === 2 && (
          <>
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
            <div className="selected-users">
              <h4>חברים שנוספו:</h4>
              {selectedUsers.map((user) => (
                <span key={user.id} className="tag">{user.name}</span>
              ))}
            </div>
            <button className="create-button" onClick={() => {
              alert('הקבוצה מוכנה!');
              onClose();
            }}> סיום</button>
          </>
        )}
      </div>
    </div>
  );
}
