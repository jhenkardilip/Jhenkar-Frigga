import { Link } from 'react-router-dom';
import { CheckSquare, FolderKanban, LayoutDashboard, ListChecks } from 'lucide-react';

const FEATURES = [
  { icon: LayoutDashboard, text: 'See projects, tasks and deadlines at a glance' },
  { icon: FolderKanban, text: 'Organise work into clear, trackable projects' },
  { icon: ListChecks, text: 'Prioritise tasks and update status in one click' },
];

function AuthLayout({ children }) {
  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <CheckSquare size={19} />
          </span>
          <span className="brand-name">TaskFlow</span>
        </Link>

        <div className="auth-aside-content">
          <span className="eyebrow">Project &amp; task management</span>
          <h1>Plan the work. Track progress. Finish on time.</h1>
          <p>
            TaskFlow keeps your projects, tasks and deadlines in one clear workspace, so you always
            know what to do next.
          </p>
          <ul className="auth-features">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text}>
                <span className="auth-feature-icon" aria-hidden="true">
                  <Icon size={17} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="auth-aside-foot">© {new Date().getFullYear()} TaskFlow</p>
      </aside>

      <main className="auth-main">
        <div className="auth-card">{children}</div>
      </main>
    </div>
  );
}

export default AuthLayout;
