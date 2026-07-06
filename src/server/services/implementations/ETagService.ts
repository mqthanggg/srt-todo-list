import { createHash } from 'crypto';
import { IETagService } from '../interfaces/IETagService';

export class ETagService implements IETagService {
  buildEtag(payload: unknown): string {
    const json = typeof payload === 'string' ? payload : JSON.stringify(payload);
    const hash = createHash('sha1').update(json).digest('hex');
    // Weak ETag format with quotes to follow HTTP semantics
    return `W/"${hash}"`;
  }

  isMatch(ifNoneMatch: string | undefined, currentEtag: string): boolean {
    if (!ifNoneMatch) return false;
    // Support multiple etags in a header like: "etag1", "etag2"
    return ifNoneMatch.split(',').map((s) => s.trim()).includes(currentEtag);
  }
}
