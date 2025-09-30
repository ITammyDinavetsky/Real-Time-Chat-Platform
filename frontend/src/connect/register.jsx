import { useNavigate } from 'react-router-dom';
import { fetchServer } from '../service/server';
import { UserContext } from '../userContext';
import { useContext } from 'react';
import './Register.css';

const Register = () => {
    const navigate = useNavigate();
    const { setCurrentUser } = useContext(UserContext);

    const tryToSign = async (e) => {
        e.preventDefault();
        const tempPhone = e.target.phone.value;
        if (tempPhone !== e.target.verifyPhone.value) {
            alert("המספרים לא תואמים");
            return;
        }

        const usersResponse = await fetchServer("/users/login", { phone: tempPhone }, 'post');
        if (usersResponse) {
            if (usersResponse.length > 0) {
                alert("הטלפון כבר קיים");
                return;
            } else {
                const usersResponse1 = await fetchServer("/users/register", {
                    name: e.target.name.value,
                    phone: tempPhone,
                    email: e.target.email.value
                }, 'post');

                if (usersResponse1) {
                    localStorage.setItem("currentUserId", JSON.stringify(usersResponse1.id));
                    setCurrentUser(usersResponse1);
                    navigate('/home/users/' + usersResponse1.name);
                } else {
                    alert("קרתה שגיאה, נסה שוב מאוחר יותר");
                }
            }
        }
    }

    const changeToLogin = () => {
        navigate('/');
    };

    return (
        <div className="register-container">
            <form onSubmit={tryToSign} className="register-form">
                <h2 className="register-title">צור חשבון</h2>

                <label htmlFor="name">שם משתמש</label>
                <input id="name" type="text" required />

                <label htmlFor="phone">מספר טלפון</label>
                <input id="phone" type="tel" required />

                <label htmlFor="verifyPhone">אימות טלפון</label>
                <input id="verifyPhone" type="tel" required />

                <label htmlFor="email">אימייל</label>
                <input name="email" type="email" required />

                <button type="submit" className="register-button submit">הרשמה</button>
                <button type="button" onClick={changeToLogin} className="register-button switch">
                    חזרה להתחברות
                </button>
            </form>
        </div>
    );
};

export default Register;
