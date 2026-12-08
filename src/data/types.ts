/* ડેટાનો આકાર — જૂની એપ (v-87) જેવો જ, જેથી જૂનો ડેટા સીધો ચાલે.
   બધા ફીલ્ડ વૈકલ્પિક રાખ્યા છે (જૂના બેકઅપમાં ન પણ હોય). */
export interface Exam { id: string; name: string; active?: boolean; date?: string }
/* ex = જે પરીક્ષાઓમાં આ વિભાગ/ફોલ્ડર/વિષય દેખાય (જૂની એપ v-50 જેવું) */
export interface Section { id: string; examId: string; name: string; ex?: string[] }
export interface SFolder { id: string; examId?: string; sectionId: string; parentId?: string | null; name: string; ex?: string[] }
export interface Subject { id: string; examId: string; sectionId?: string | null; folderId?: string | null; name: string; ex?: string[] }
export interface Topic { id: string; subjectId: string; name: string; status?: 'not_started' | 'studying' | 'completed'; revCount?: number; completedDate?: string }
export interface Question { q: string; opts: string[]; ans?: number | null; star?: boolean }
export interface Attempt { id: string; date: string; mode: string; pct?: number; correct?: number; total?: number }
export interface QFolder { id: string; examId: string; parentId?: string | null; name: string; kind?: string }
export interface QTest {
  id: string; examId: string; folderId?: string | null; name: string;
  questions: Question[]; attempts?: Attempt[]; topicIds?: string[]; topicId?: string | null; auto?: boolean;
}
export interface Revision { id: string; topicId?: string; subjectId?: string; dueDate?: string; status?: string; completedDate?: string; stage?: number; subtopicId?: string }
export interface Subtopic { id: string; topicId: string; subjectId: string; name: string; completed?: boolean }
export interface StudyLog { id: string; date: string; subjectId: string; chapters?: string; notes?: string; topicId?: string; topicIds?: string[]; subtopicIds?: string[] }
export interface QRevision { id: string; testId: string; dueDate?: string; status?: string }

export interface AppData {
  exams: Exam[]; sections: Section[]; sfolders: SFolder[]; subjects: Subject[]; topics: Topic[];
  qfolders: QFolder[]; qtests: QTest[]; revisions: Revision[]; qrevs?: QRevision[]; subtopics?: Subtopic[]; studyLogs?: StudyLog[];
  settings: Record<string, unknown>;
  [extra: string]: unknown; // જૂના ફીલ્ડ ગુમાવવા નથી
}
export const emptyData = (): AppData => ({
  exams: [], sections: [], sfolders: [], subjects: [], topics: [], qfolders: [], qtests: [], revisions: [], qrevs: [], settings: {},
});
