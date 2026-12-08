import { EmptyState, Button } from '../../components/ui';
import { navigate } from '../../app/routes/router';
export default function NotFound() {
  return <div className="ep-page"><EmptyState text="આ પેજ મળ્યું નથી" action={<Button variant="primary" onClick={() => navigate('/', { replace: true })}>હોમ પર જાઓ</Button>} /></div>;
}
