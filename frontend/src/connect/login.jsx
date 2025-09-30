import { useNavigate } from 'react-router-dom';
import { UserContext } from '../userContext';
import { useContext } from 'react';
import { fetchServer } from '../service/server';
import './Login.css'; // הוספנו עיצוב

const Login = () => {
    const navigate = useNavigate();
    const { setCurrentUser } = useContext(UserContext);

    const tryToLogin = async (e) => {
        e.preventDefault();
        const usersResponse = await fetchServer(`/users/login`, {
            phone: e.target.Phone.value
        }, 'post');
        if (usersResponse[0]?.id) {
            localStorage.setItem("currentUserId", JSON.stringify(usersResponse[0].id));
            setCurrentUser(usersResponse[0]);
            navigate('/home/users/' + usersResponse[0].id);
        } else {
            alert('אנא הקש פרטים נכונים ומשתמש פעיל');
        }
    }

    const changeToSign = () => {
        navigate('/register');
    };

    return (
        <div className="login-container">
            <form onSubmit={tryToLogin} className="login-form">
                <h2 className="login-title">ברוך הבא</h2>
                <label htmlFor="Phone" className="login-label">מספר טלפון</label>
                <input id="Phone" type="tel" required className="login-input" />
                <button type="submit" className="login-button login-submit">התחבר</button>
                <button type="button" onClick={changeToSign} className="login-button login-register">
                    הירשם
                </button>
            </form>
        </div>
    );
};

export default Login;
