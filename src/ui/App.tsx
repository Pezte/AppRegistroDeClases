import { History } from './History';
import { Home } from './Home';
import { LessonForm } from './LessonForm';
import { NewStudent } from './NewStudent';
import { ScheduleEditor } from './ScheduleEditor';
import { Occurrence } from './Occurrence';
import { Week } from './Week';
import { Settings } from './Settings';
import { useRoute } from './router';

export function App() {
  const route = useRoute();
  switch (route.name) {
    case 'new-student':
      return <NewStudent />;
    case 'lesson':
      return <LessonForm key={route.id + (route.date ?? '')} studentId={route.id} initialDate={route.date} />;
    case 'week':
      return <Week key={route.monday ?? 'hoy'} initialMonday={route.monday} />;
    case 'occurrence':
      return <Occurrence studentId={route.id} slotId={route.slot} baseDate={route.date} />;
    case 'schedule':
      return <ScheduleEditor key={route.id ?? 'nuevo'} studentId={route.id} />;
    case 'history':
      return <History key={route.id} studentId={route.id} saved={route.saved} />;
    case 'settings':
      return <Settings />;
    default:
      return <Home />;
  }
}
