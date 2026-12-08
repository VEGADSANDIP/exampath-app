import { dataStore } from '../../store/data';
import { getActiveExam } from './selectors';
/* પેજમાં: const { d, exam } = useExam() */
export function useExam() {
  const d = dataStore.use((s) => s.data);
  return { d, exam: d ? getActiveExam(d) : undefined };
}
