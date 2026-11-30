// Route handlers only need these web-standard wrappers, not the Next.js server.
export class NextRequest extends Request {
  get nextUrl() { return new URL(this.url); }
  get cookies() {
    return { get: (name: string) => {
      const entry = (this.headers.get('cookie') ?? '').split(';').find((part) => part.trim().startsWith(`${name}=`));
      return entry ? { value: decodeURIComponent(entry.trim().slice(name.length + 1)) } : undefined;
    } };
  }
}
export class NextResponse extends Response {
  static json(body: unknown, init?: ResponseInit) { return Response.json(body, init); }
}
