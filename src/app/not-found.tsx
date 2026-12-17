import { Action } from '@/shell'
export default function Missing() {
  return (
    <section className="wrap reading">
      <div className="crumb">System / 404</div>
      <h1>
        Page not found<span className="blue">.</span>
      </h1>
      <Action href="/">Back to System</Action>
    </section>
  )
}
