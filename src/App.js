import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000';

function App() {
    const [todos, setTodos] = useState([]);
    const [text, setText] = useState('');
    const [category, setCategory] = useState('General');
    const [deadline, setDeadline] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [token, setToken] = useState(localStorage.getItem('token') || '');
    const [isRegistering, setIsRegistering] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (token) fetchTodos();
    }, [token]);

    const fetchTodos = async () => {
        const res = await axios.get(`${API_URL}/todos`, {
            headers: { authorization: token }
        });
        setTodos(res.data);
    };

    const register = async () => {
        try {
            await axios.post(`${API_URL}/auth/register`, { username, password });
            setError('Registered! Please log in.');
            setIsRegistering(false);
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        }
    };

    const login = async () => {
        try {
            const res = await axios.post(`${API_URL}/auth/login`, { username, password });
            localStorage.setItem('token', res.data.token);
            setToken(res.data.token);
            setError('');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken('');
        setTodos([]);
    };

    const addTodo = async () => {
        if (!text) return;
        await axios.post(`${API_URL}/todos`, { text, category, deadline }, {
            headers: { authorization: token }
        });
        setText('');
        setCategory('General');
        setDeadline('');
        fetchTodos();
    };

    const toggleTodo = async (id) => {
        await axios.put(`${API_URL}/todos/${id}`, {}, {
            headers: { authorization: token }
        });
        fetchTodos();
    };

    const deleteTodo = async (id) => {
        await axios.delete(`${API_URL}/todos/${id}`, {
            headers: { authorization: token }
        });
        fetchTodos();
    };

    if (!token) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">
                    <h2 className="text-2xl font-bold text-center mb-6 text-gray-700">
                        {isRegistering ? 'Register' : 'Login'}
                    </h2>
                    {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}
                    <input
                        className="w-full border border-gray-300 rounded px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                    <input
                        className="w-full border border-gray-300 rounded px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        placeholder="Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    {isRegistering ? (
                        <>
                            <button
                                onClick={register}
                                className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
                            >
                                Register
                            </button>
                            <p className="text-center text-sm mt-4 text-gray-600">
                                Already have an account?{' '}
                                <span
                                    className="text-blue-500 cursor-pointer hover:underline"
                                    onClick={() => setIsRegistering(false)}
                                >
                                    Login
                                </span>
                            </p>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={login}
                                className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
                            >
                                Login
                            </button>
                            <p className="text-center text-sm mt-4 text-gray-600">
                                No account?{' '}
                                <span
                                    className="text-blue-500 cursor-pointer hover:underline"
                                    onClick={() => setIsRegistering(true)}
                                >
                                    Register
                                </span>
                            </p>
                        </>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-lg">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-700">To-Do App</h2>
                    <button
                        onClick={logout}
                        className="text-sm bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
                    >
                        Logout
                    </button>
                </div>

                <div className="flex flex-col gap-2 mb-6">
                    <input
                        className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Enter task"
                    />
                    <select
                        className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <option value="General">General</option>
                        <option value="Work">Work</option>
                        <option value="Personal">Personal</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Health">Health</option>
                    </select>
                    <input
                        className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        type="date"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                    />
                    <button
                        onClick={addTodo}
                        className="bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
                    >
                        Add Task
                    </button>
                </div>

                <ul className="space-y-3">
                    {todos.map(todo => (
                        <li
                            key={todo._id}
                            className="flex items-center justify-between bg-gray-50 px-4 py-3 rounded-lg border border-gray-200"
                        >
                            <div className="flex flex-col">
                                <span
                                    onClick={() => toggleTodo(todo._id)}
                                    className={`cursor-pointer font-medium ${todo.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}
                                >
                                    {todo.text}
                                </span>
                                <span className="text-xs text-blue-400">{todo.category}</span>
                                {todo.deadline && (
                                    <span className="text-xs text-red-400">
                                        Due: {new Date(todo.deadline).toLocaleDateString()}
                                    </span>
                                )}
                            </div>
                            <button
                                onClick={() => deleteTodo(todo._id)}
                                className="text-sm bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
                            >
                                Delete
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

export default App;