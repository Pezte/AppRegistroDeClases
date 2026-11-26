import { History } from './History';
import { Home } from './Home';
import { LessonForm } from './LessonForm';
import { NewStudent } from './NewStudent';
import { Settings } from './Settings';
import { useRoute } from './router';

export function App() {
  const route = useRoute();
  switch (route.name) {
    case 'new-student':
      return <NewStudent />;
    case 'lesson':
      return <LessonForm key={route.id} studentId={route.id} />;
    case 'history':
      return <History key={route.id} studentId={route.id} saved={route.saved} />;
    case 'settings':
      return <Settings />;
    default:
      return <Home />;
  }
}
