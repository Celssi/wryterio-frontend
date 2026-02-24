declare module 'turndown' {
  interface TurndownOptions {
    headingStyle?: 'setext' | 'atx';
  }

  class TurndownService {
    constructor(options?: TurndownOptions);
    turndown(html: string | Node): string;
  }

  export default TurndownService;
}
