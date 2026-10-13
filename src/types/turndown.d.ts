declare module 'turndown' {
  interface TurndownOptions {
    headingStyle?: 'setext' | 'atx';
  }

  interface TurndownRule {
    filter: string | string[] | ((node: HTMLElement) => boolean);
    replacement: (content: string, node: HTMLElement) => string;
  }

  class TurndownService {
    constructor(options?: TurndownOptions);
    turndown(html: string | Node): string;
    addRule(key: string, rule: TurndownRule): this;
  }

  export default TurndownService;
}
