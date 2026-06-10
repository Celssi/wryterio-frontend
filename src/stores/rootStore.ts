import { bookMetadataStore } from './bookMetadataStore';
import type { BookMetadataStore } from './bookMetadataStore';
import { bookOperationsStore } from './bookOperationsStore';
import type { BookOperationsStore } from './bookOperationsStore';
import { bookStateStore } from './bookStateStore';
import type { BookStateStore } from './bookStateStore';
import { chapterOperationsStore } from './chapterOperationsStore';
import type { ChapterOperationsStore } from './chapterOperationsStore';
import { EditorStateStore } from './editorStateStore';
import { LanguageStore } from './languageStore';
import { UIStateStore } from './uiStateStore';

export interface RootStore {
  bookStateStore: BookStateStore;
  bookOperationsStore: BookOperationsStore;
  chapterOperationsStore: ChapterOperationsStore;
  languageStore: LanguageStore;
  editorStateStore: EditorStateStore;
  uiStateStore: UIStateStore;
  bookMetadataStore: BookMetadataStore;
}

export const rootStore: RootStore = {
  bookStateStore,
  bookOperationsStore,
  chapterOperationsStore,
  languageStore: new LanguageStore(),
  editorStateStore: new EditorStateStore(),
  uiStateStore: new UIStateStore(),
  bookMetadataStore,
};
