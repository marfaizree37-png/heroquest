export default function Toast({ msg, type = 'good' }) {
  if (!msg) return null
  return <div className={`toast${type === 'bad' ? ' bad' : type === 'good' ? ' good' : ''}`}>{msg}</div>
}
