import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { debounce } from './utils/debounce';

const API = 'http://localhost:5000/todos';

export default function App() {
	const [todos, setTodos] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const [text, setText] = useState('');
	const [searchInput, setSearchInput] = useState('');
	const [search, setSearch] = useState('');
	const [sortAZ, setSortAZ] = useState(false);

	const fetchTodos = async () => {
		setLoading(true);
		setError(null);
		try {
			const { data } = await axios.get(API);
			setTodos(data);
		} catch (e) {
			setError(e.message || 'Error');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchTodos();
	}, []);

	const onSearchInput = useMemo(() => debounce((v) => setSearch(v), 400), []);

	const view = useMemo(() => {
		let data = todos;
		if (search) {
			const q = search.toLowerCase();
			data = data.filter((t) => (t.title || '').toLowerCase().includes(q));
		}
		if (sortAZ) {
			data = [...data].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
		}
		return data;
	}, [todos, search, sortAZ]);

	const addTodo = async () => {
		const title = text.trim();
		if (!title) return;
		try {
			await axios.post(API, { title, completed: false, createdAt: Date.now() });
			setText('');
			await fetchTodos();
		} catch (e) {
			console.error(e);
		}
	};

	const toggleTodo = async (todo) => {
		try {
			await axios.patch(`${API}/${todo.id}`, { completed: !todo.completed });
			await fetchTodos();
		} catch (e) {
			console.error(e);
		}
	};

	const editTodo = async (todo) => {
		const next = window.prompt('Edit title', todo.title);
		if (next == null) return;
		const title = next.trim();
		if (!title) return;
		try {
			await axios.patch(`${API}/${todo.id}`, { title });
			await fetchTodos();
		} catch (e) {
			console.error(e);
		}
	};

	const deleteTodo = async (id) => {
		try {
			await axios.delete(`${API}/${id}`);
			await fetchTodos();
		} catch (e) {
			console.error(e);
		}
	};

	return (
		<div className="container">
			<h1>Список задач</h1>

			<div className="row">
				<input
					value={text}
					onChange={(e) => setText(e.target.value)}
					placeholder="New todo"
					onKeyDown={(e) => e.key === 'Enter' && addTodo()}
				/>
				<button onClick={addTodo}>Add</button>
			</div>

			<div className="row">
				<input
					value={searchInput}
					onChange={(e) => {
						setSearchInput(e.target.value);
						onSearchInput(e.target.value);
					}}
					placeholder="Search…"
				/>
				<button onClick={() => setSortAZ((s) => !s)}>
					{sortAZ ? 'Default order' : 'Sort A–Z'}
				</button>
			</div>

			{loading && <p>Loading…</p>}
			{error && <p className="error">{error}</p>}

			<ul className="list">
				{view.map((todo) => (
					<li key={todo.id} className="item">
						<label className="checkbox">
							<input
								type="checkbox"
								checked={!!todo.completed}
								onChange={() => toggleTodo(todo)}
							/>
							<span className={todo.completed ? 'done' : ''}>
								{todo.title}
							</span>
						</label>
						<div className="actions">
							<button onClick={() => editTodo(todo)}>Edit</button>
							<button
								className="danger"
								onClick={() => deleteTodo(todo.id)}
							>
								Delete
							</button>
						</div>
					</li>
				))}
			</ul>
		</div>
	);
}
