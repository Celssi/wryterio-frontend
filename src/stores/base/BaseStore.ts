import { makeAutoObservable } from 'mobx';

/**
 * Base store class that provides automatic MobX observable setup
 * Eliminates the need for repeated `makeAutoObservable(this)` in constructors
 */
export abstract class BaseStore {
  constructor() {
    makeAutoObservable(this);
  }
}
