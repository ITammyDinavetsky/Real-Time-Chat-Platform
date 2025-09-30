import { useNavigate } from 'react-router-dom';
import { UserContext } from './userContext';
import { useContext, useEffect, useState } from 'react';
import './css/mainLayout.css';
import { FaPlus ,FaCog} from 'react-icons/fa';

import GroupList from './display/groupList.jsx';
import ChatWindow from './display/chatWindow.jsx';
import CreateGroupModal from './display/createGroupModel.jsx'; // קומפוננטת יצירת קבוצה חדשה
import UserSettingsModal from './display/userSettingsModal.jsx';
const Home = () => {
  const { currentUser, setCurrentUser } = useContext(UserContext);
  const [currentGroup, setCurrentGroup] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const navigate = useNavigate();
  const [showSettings, setShowSettings] = useState(false);
  const [newGroup,setNewGroup]=useState(null);

  const logout = () => {
    localStorage.clear();
    setCurrentUser(null);
    alert("byyyyy");
    navigate('/login', { replace: true });
  };

  // const handleGroupCreated = (newGroup) => {
  //   setCurrentGroup(newGroup);
  //   // כאן אפשר גם לעדכן את רשימת הקבוצות אם צריך
  // };
 
 const onCreatedGroup=(newGroup)=>{
   setCurrentGroup(newGroup);
   setNewGroup(newGroup);
   }
  return (
    <div className="chat-container">
      <header className="chat-header">
        <div className="user-name">{currentUser?.name}</div>
        <button onClick={() => setShowSettings(true)}>
          <FaCog size={20} />
        </button>
        <button className="logout-button" onClick={logout}>התנתק</button>
     
      </header>

      <div className="chat-body">
        <aside className="group-list">
          <GroupList  newGroup={newGroup} onSelectGroup={(group) => setCurrentGroup(group)} />
        </aside>
        <main className="chat-window">
          <ChatWindow group={currentGroup} />
        </main>
      </div>

      <button className="floating-button" onClick={() => setShowCreateModal(true)}>
        <FaPlus size={20} color="white" />
      </button>
      {showSettings && <UserSettingsModal logout={()=>logout()} onClose={() => setShowSettings(false)} />}

      {showCreateModal && (
        <CreateGroupModal
          onClose={() => setShowCreateModal(false)}
          onCreated={(newGroup)=>onCreatedGroup(newGroup)}
        />
      )}
    </div>
  );
};

export default Home;
