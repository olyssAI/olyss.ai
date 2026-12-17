import Launcher from '@/launcher'
export const metadata = {
  title: 'Explore modules',
  description:
    'Try interactive simulations of customer intelligence, voice, autonomous agents, business workflows and robotics.',
  alternates: { canonical: '/modules' },
}
export default function Page() {
  return <Launcher />
}
