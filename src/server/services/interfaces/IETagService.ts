export interface IETagService {
  buildEtag(payload: unknown): string;
  isMatch(ifNoneMatch: string | undefined, currentEtag: string): boolean;
}
