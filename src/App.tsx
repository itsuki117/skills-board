import { useRoute } from './router';
import HomePage from './pages/HomePage';
import ToolPage from './pages/ToolPage';
import CategoryPage from './pages/CategoryPage';
import SkillDetailPage from './pages/SkillDetailPage';

export default function App() {
  const route = useRoute();
  switch (route.page) {
    case 'home':
      return <HomePage />;
    case 'tool':
      return <ToolPage toolId={route.toolId} />;
    case 'category':
      return <CategoryPage toolId={route.toolId} categoryId={route.categoryId} />;
    case 'skill':
      return <SkillDetailPage toolId={route.toolId} skillId={route.skillId} />;
  }
}
