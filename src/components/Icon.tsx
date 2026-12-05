import {
  BookOpen, Brain, Bug, ChartColumn, ClipboardList, Code, FileText, FlaskConical, GitBranch, Globe, Keyboard, Layers,
  LayoutGrid, Lightbulb, ListChecks, MessageSquare, Plug, Presentation, Puzzle, Repeat, Search, Settings, Shapes, Sparkles,
  SquarePen, Table, Tag, Terminal, Workflow, Zap, Palette, Atom, WandSparkles, Clapperboard, Gamepad2, Move3d, ScanSearch, Box, Cuboid, Monitor, type LucideIcon, type LucideProps,
} from 'lucide-react';

/** サーバーが返すアイコン名 → コンポーネント。未知の名前は Puzzle。 */
const ICONS: Record<string, LucideIcon> = {
  BookOpen, Brain, Bug, ChartColumn, ClipboardList, Code, FileText, FlaskConical, GitBranch, Globe, Keyboard, Layers,
  LayoutGrid, Lightbulb, ListChecks, MessageSquare, Plug, Presentation, Puzzle, Repeat, Search, Settings, Shapes, Sparkles,
  SquarePen, Table, Tag, Terminal, Workflow, Zap, Palette, Atom, WandSparkles, Clapperboard, Gamepad2, Move3d, ScanSearch, Box, Cuboid, Monitor,
};

export function Icon({ name, ...props }: { name?: string } & LucideProps) {
  const C = (name && ICONS[name]) || Puzzle;
  return <C strokeWidth={1.8} {...props} />;
}
