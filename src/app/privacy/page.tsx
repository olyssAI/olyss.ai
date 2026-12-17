import Link from 'next/link'
import { Action } from '@/shell'
export const metadata = {
  title: 'Privacy',
  description: 'How Olyss handles demo activity, microphone access and project enquiries.',
  alternates: { canonical: '/privacy' },
}
export default function Privacy() {
  return (
    <article className="wrap reading">
      <div className="crumb">
        <Link href="/">System</Link> / Privacy
      </div>
      <h1>
        Privacy<span className="blue">.</span>
      </h1>
      <h2>Exploring the demos</h2>
      <p>
        All customer profiles, transactions and analytics are fictional. The cameras use sample images.
        Visitors stay anonymous unless they choose to identify themselves through an authorized loyalty or
        CRM integration. Personalized offers require a separate opt-in for each channel. No demo opens
        your camera, sends a customer message or creates a booking. The activity log stays in this page
        session. Your browser remembers whether you saw the intro until the tab session ends. This site
        includes no analytics or advertising trackers.
      </p>
      <h2>Voice</h2>
      <p>
        The sample uses a local device voice where available and otherwise shows timed text. It leaves
        your microphone off. If live voice is enabled, you can choose to share microphone audio with
        OpenAI for a fictional call of up to 90 seconds. Olyss does not save recordings or transcripts.
        Avoid sharing personal details.{' '}
        <a href="https://openai.com/policies/privacy-policy/">Read OpenAI’s privacy policy</a>.
      </p>
      <h2>Project enquiries</h2>
      <p>
        When you send an enquiry, the site checks your name, email, optional company, selected starting
        point and message. With the enquiry inbox enabled, we store these details, a submission
        identifier, the submission time and the follow-up status in Google Cloud Firestore. Only the
        authorized Olyss administrator can open the inbox. Firebase Authentication verifies the
        administrator and a necessary session cookie keeps them signed in for up to one hour. When email
        delivery is enabled, the server sends these details and a submission identifier through Resend to
        the Olyss Gmail inbox. Sites using the alternative webhook send the same details to the configured
        enquiry service. The server uses temporary request counters to limit abuse. If delivery is
        unavailable, you can copy the enquiry to your clipboard.
      </p>
      <h2>Questions or corrections</h2>
      <p>
        Use General enquiry to contact Olyss about your information when delivery is enabled. Avoid
        sending sensitive information.
      </p>
      <Action href="/contact?context=general">Contact us</Action>
    </article>
  )
}
