import { statusDot } from '../../utils/format'
export function StatusPill({ status }: { status: string }) {
  return <span className="status"><span className={`dot ${statusDot(status)}`} aria-hidden="true" />{status}</span>
}
