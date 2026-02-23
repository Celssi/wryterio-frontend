declare module '@turbodocx/html-to-docx' {
  interface HtmlToDocxOptions {
    title?: string;
    author?: string;
    subject?: string;
    keywords?: string;
    description?: string;
    fileName?: string;
    lang?: string;
    creator?: string;
    lastModifiedBy?: string;
  }

  function htmlToDocx(htmlString: string, options?: HtmlToDocxOptions): Promise<Buffer>;

  export = htmlToDocx;
}
