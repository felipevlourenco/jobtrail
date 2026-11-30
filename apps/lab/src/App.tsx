import {
    Badge,
    Button,
    Tabs,
    ToastProvider,
    useLocalStorage,
} from '@jobtrail/ui';
import { useEffect, useReducer, useState } from 'react';
import './App.css';
import Board from './pages/Board/Board';
import List from './pages/List/List';
import { type BoardItem } from './store/boardReducer';
import historyReducer from './store/historyReducer';

type Theme = 'light' | 'dark';
const THEME_KEY = 'theme';

const seedItems: BoardItem[] = [
    {
        id: 1,
        company: 'Northstar',
        role: 'Frontend Engineer',
        state: 'done',
    },
    {
        id: 2,
        company: 'Brightside',
        role: 'Product Designer',
        state: 'done',
    },
    {
        id: 3,
        company: 'Acme',
        role: 'Full Stack Developer',
        state: 'in_progress',
    },
    {
        id: 4,
        company: 'Greenfield Labs',
        role: 'Software Engineer',
        state: 'in_progress',
    },
    {
        id: 5,
        company: 'Orbit',
        role: 'Backend Engineer',
        state: 'applied',
    },
    {
        id: 6,
        company: 'Paperplane',
        role: 'QA Engineer',
        state: 'applied',
    },
    {
        id: 7,
        company: 'Atlas',
        role: 'UX Researcher',
        state: 'applied',
    },
    {
        id: 8,
        company: 'Juniper',
        role: 'Technical Writer',
        state: 'done',
    },
    {
        id: 9,
        company: 'Cloudline',
        role: 'Platform Engineer',
        state: 'in_progress',
    },
];

// The seed repeated up to 10000 items, each with a unique id and company name.
const testItems: BoardItem[] = Array.from({ length: 100 }, (_, index) => {
    const seed = seedItems[index % seedItems.length];

    return { ...seed, id: index + 1, company: `${seed.company} ${index + 1}` };
});

const getInitialTheme = (): Theme => {
    if (window.localStorage) {
        const theme = localStorage.getItem(THEME_KEY);

        if (theme !== null) {
            return theme as Theme;
        }
    }

    return 'light';
};

const setInitialTheme = (theme: Theme) => {
    if (window.localStorage) {
        localStorage.setItem(THEME_KEY, theme);
    }
};

function App() {
    const [theme, setTheme] = useState<Theme>(() => getInitialTheme());

    // Shared by Board and List: both stay mounted inside the tabs.
    const { getValue, setValue } = useLocalStorage<BoardItem[]>('board', []);
    // const [state, dispatch] = useReducer(boardReducer, null, () => ({
    //     items: getValue() ?? testItems,
    // }));
    const [state, dispatch] = useReducer(historyReducer, null, () => ({
        past: [],
        present: {
            items: getValue() ?? testItems,
        },
    }));

    useEffect(() => {
        setValue(state.present.items);
    }, [state.present.items]);

    // Theme CSS targets <html> (:root[data-theme="dark"]), not a nested element.
    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    const handleThemeChange = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        setInitialTheme(newTheme);
    };

    const handleUndo = (event: globalThis.KeyboardEvent) => {
        if ((event.metaKey || event.ctrlKey) && event.key === 'z') {
            dispatch({
                type: 'undo',
            });
        }
    };

    useEffect(() => {
        window.addEventListener('keydown', handleUndo);

        return () => window.removeEventListener('keydown', handleUndo);
    }, []);

    return (
        <ToastProvider>
            <main>
                <div
                    style={{
                        margin: '16px 0px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <Button
                        variant="primary"
                        size="md"
                        onClick={handleThemeChange}
                    >
                        Toggle theme
                    </Button>
                    <Badge>Command + Z</Badge>
                </div>
                <Tabs defaultValue="board" className="app--tabs">
                    <Tabs.List aria-label="View">
                        <Tabs.Tab value="board">Board</Tabs.Tab>
                        <Tabs.Tab value="list">List</Tabs.Tab>
                    </Tabs.List>
                    <Tabs.Panel value="board" className="app--panel">
                        <Board
                            items={state.present.items}
                            dispatch={dispatch}
                        />
                    </Tabs.Panel>
                    <Tabs.Panel value="list" className="app--panel">
                        <List items={state.present.items} />
                    </Tabs.Panel>
                </Tabs>
            </main>
        </ToastProvider>
    );
}

export default App;
