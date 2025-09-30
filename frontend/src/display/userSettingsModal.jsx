import { useContext, useState } from 'react';
import { UserContext } from '../userContext';
import '../css/userSettingsModal.css';
import { FaTimes } from 'react-icons/fa';
import { fetchServer } from '../service/server';
import { useNavigate } from 'react-router-dom';

export default function UserSettingsModal({logout, onClose }) {
  const { currentUser, setCurrentUser } = useContext(UserContext);
  const [name, setName] = useState(currentUser?.name);
  const [email, setEmail] = useState(currentUser?.email);
  const [loading, setLoading] = useState(false);
   const navigate = useNavigate();

  const handleUpdate = async () => {
    setLoading(true);
    const updatedUser = await fetchServer( `/users/`,{id:currentUser.id,name:name,
      email:email},'put');
    setCurrentUser({...currentUser,name:name,email:email});
    setLoading(false);
    onClose();
  };

  const handleDelete = async () => {
    const confirmed = window.confirm('האם אתה בטוח שברצונך למחוק את החשבון? פעולה זו אינה הפיכה.');
    if (!confirmed) return;

    await fetchServer( `/users/${currentUser.id}`,{},'delete');
    logout();
    
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-btn" onClick={onClose}><FaTimes /></button>
        <h2>הגדרות משתמש</h2>
        <div className="field">
          <label>מספר טלפון</label>
          <div className="readonly">{currentUser?.phone}</div>
        </div>
        <div className="field">
          <label>שם</label>
          <input value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="field">
          <label>אימייל</label>
          <input value={email} onChange={e => setEmail(e.target.value)} />
        </div>

        <div className="actions">
          <button onClick={handleUpdate} disabled={loading}>עדכן</button>
          <button onClick={handleDelete} className="danger">סגור חשבון</button>
        </div>
      </div>
    </div>
  );
}
