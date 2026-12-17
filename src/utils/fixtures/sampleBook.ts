import type { Book } from '@/models/content';

/** Shared sample book for markdown export fixture tests. */
export const sampleBook = {
  id: 'b1',
  title: 'Testikirja',
  author: 'Kirjailija',
  lang: 'fi',
  dedication: 'Omistus',
  description: 'Kuvaus',
  targetWordCount: '1000',
  bookPlan: 'Suunnitelma',
  notes: [{ id: 'n1', content: 'Muistiinpano' }],
  storyElements: [{ id: 's1', type: 'character', name: 'Sankari', description: 'Rohkea' }],
  plotTimeline: [
    {
      id: 'p1',
      name: 'Alku',
      percentageStart: 0,
      percentageEnd: 10,
      act: 1,
      description: 'Alkaa',
      notes: 'Huom',
    },
  ],
  chapters: [
    {
      id: 'c1',
      title: 'Ensimmäinen',
      content: '<p>Hei <strong>maailma</strong>.</p><h2>Alaotsikko</h2><p>Lisää.</p>',
    },
    { id: 'c2', title: 'Tyhjä', content: '' },
    { id: 'c3', title: 'Kolmas', content: '<p>Loppu.</p>' },
  ],
} as Book;
