declare module '*.css' {
  const content: Record<string, string>
  export default content
}

declare module 'pdf-parse' {
  function pdfParse(buffer: Buffer): Promise<{ text: string; numpages: number; info: Record<string, string> }>
  export default pdfParse
}
