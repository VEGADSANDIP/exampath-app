/* બધું ગુજરાતી લખાણ એક જગ્યાએ */
export const gu = {
  appName: 'ExamPath',
  nav: { home: 'હોમ', exams: 'એક્ઝામ', mock: 'MCQ', map: 'નકશો', calendar: 'કેલેન્ડર' },
  common: { back: 'પાછા', edit: 'એડિટ', save: 'સેવ કરો', cancel: 'રદ', clear: 'સાફ કરો', search: 'શોધો...', filter: 'ફિલ્ટર', done: 'થઈ ગયું', soon: 'આ ભાગ આગળના તબક્કામાં આવશે' },
  filter: { sort: 'ક્રમ', filter: 'ફિલ્ટર', show: (n: number) => `${n} પરિણામ બતાવો`, none: 'ફિલ્ટરથી કંઈ મળ્યું નથી', clearFilters: 'ફિલ્ટર સાફ કરો' },
} as const;
