'use client';

import React from 'react';
import LayoutTemplate from '@/components/layout/LayoutTemplate';
import { clearConsent } from '@/lib/consent';

const link = 'text-primary hover:underline';

// Forgetting the stored answer is all this can do from here: a pixel already
// running stays until the page is replaced, so the reload is part of the fix,
// not a nicety.
function resetConsent(e: React.MouseEvent) {
  e.preventDefault();
  clearConsent();
  window.location.reload();
}

export default function PrivacyEn() {
  return (
    <LayoutTemplate>
      <div className="py-20 bg-background">
        <div className="container max-w-4xl mx-auto">
          <div>
            <h1 className="text-4xl font-bold mb-6">Privacy Policy</h1>
            <p className="text-muted-foreground mb-8">Last updated: 27 December 2026</p>

            <div className="prose prose-lg dark:prose-invert max-w-none space-y-8">
              <section>
                <h2 className="text-2xl font-semibold mb-4">Introduction</h2>
                <p>
                  Mayorana (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is a Swiss software company. This policy explains what
                  personal data we collect when you use the website mayorana.ch, the desktop tools downloaded from it and
                  the scan2fil phone app, why we collect it, and what you can ask us to do with it.
                </p>
                <p className="mt-4">
                  api0, our MCP gateway, is covered by its own{' '}
                  <a href="https://api0.ai/privacy" target="_blank" rel="noopener noreferrer" className={link}>
                    privacy policy
                  </a>
                  , not by this one.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Information You Give Us</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>Contact and founding-user forms:</strong> your name, email address, company (optional), the
                    topic you chose and your message.
                  </li>
                  <li>
                    <strong>Sign-in</strong> with Google, Microsoft or GitHub: your email address, name and account
                    identifier, as provided by that service. Or with a code sent to your email address: then only that
                    address. The site&apos;s download buttons require it for some tools; for the others it is optional.
                  </li>
                  <li>
                    <strong>Purchases</strong> of a paid edition: your email address and the licence issued to you. Card
                    details are entered on Stripe&apos;s payment page and never reach us.
                  </li>
                  <li>
                    <strong>Your email choice:</strong> whether you want product emails from us, when you said so, on which
                    page, and the language of the site at the time.
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Information Collected Automatically</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>Server logs.</strong> Like any web server, ours records each request: IP address, time, page or
                    file requested, browser user agent and referring page. These logs are deleted after about two weeks.
                    Before that, a nightly job turns them into daily totals (downloads per tool, referring sites, countries);
                    the totals contain no IP addresses.
                  </li>
                  <li>
                    <strong>Where you came from.</strong> On your first visit, the site stores in your browser the site or
                    campaign that brought you (for example a utm_source tag). It is added to download links, so a download
                    can be counted against the channel that found you. It contains nothing about you. When you sign in,
                    it is sent with your sign-in, and we keep it with your email, together with the sites and apps
                    you sign in on and when you last did.
                  </li>
                  <li>
                    <strong>When you are signed in</strong>, we record which tools you downloaded, for which operating
                    system and when, and keep a backup of your reading progress on the blog.
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Desktop Tools</h2>
                <p className="mb-4">
                  Some desktop tools send anonymous usage statistics. This is on by default: the app tells you once, in a
                  notice at the bottom of its window, and sends nothing before you have seen it. You can turn it off from
                  that notice or, in apps that have one, from their settings; either also deletes anything not yet sent.
                  Setting DO_NOT_TRACK or DISABLE_UPDATE_CHECK in your environment turns it off in every app. Each report
                  contains a random installation identifier created on your machine, the app&apos;s name and version, your
                  operating system, and which features were used and whether they succeeded (for GitAgent, also the type of
                  Git host and AI provider you chose). Reports reach us as requests to mayorana.ch, so they appear in the
                  server logs described above, which are deleted after about two weeks. What we keep are daily totals, never
                  figures per installation.
                </p>
                <p>
                  Each tool&apos;s Claude skill can draft a bug report for you. You review it and send it yourself; nothing
                  is sent automatically.
                </p>
              </section>

              <section id="scan2fil">
                <h2 className="text-2xl font-semibold mb-4">scan2fil Phone App</h2>
                <p className="mb-4">
                  scan2fil, for iPhone and Android, reads a photo of a form or a letter and asks you the questions needed to
                  fill it in.
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>The photo.</strong> When you ask scan2fil to read a document, the photo, made smaller, is sent
                    through api0 to the AI model api0 uses in the region you chose in the app: Europe unless you change it,
                    or China. It is read to list the questions, then discarded; it is not kept on a server. Your answers,
                    the filled-in form and its PDF are made on your phone and stay there until you share them yourself.
                  </li>
                  <li>
                    <strong>Camera and photos.</strong> The app uses the camera or your photo library only when you tap
                    Take a photo or Choose from photos, and only for the photo you take or pick.
                  </li>
                  <li>
                    <strong>Sign-in</strong> with Google or Microsoft: the service tells api0 your email address, which
                    identifies your account and its AI credits. The app keeps your email address, your licence and your
                    remaining credits on your phone.
                  </li>
                  <li>
                    <strong>The free try.</strong> Without an account you can read one document. To count it, the app
                    creates a random identifier for your phone and sends it with that read. On an iPhone it is kept in the
                    Keychain, so it stays when the app is deleted and installed again.
                  </li>
                  <li>
                    <strong>Your signature</strong>, if you draw one, is kept only on your phone and is put on a form only
                    when you choose to.
                  </li>
                </ul>
                <p className="mt-4">
                  The app shows no advertising and sends no usage statistics. api0 records the use of your credits, as its
                  privacy policy describes. Deleting the app deletes what it keeps on your phone, except the iPhone
                  identifier above. To have your account and its data deleted, write to contact@mayorana.ch from the
                  address you sign in with.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Emails We Send</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>Account emails</strong> go to everyone with a plan: your licence, receipts, payment problems,
                    your monthly credits and a plan about to end. They are part of the service, so they come as long as
                    you have a plan.
                  </li>
                  <li>
                    <strong>Product emails</strong> are tips for the apps, reminders when your credits run low, a
                    monthly digest of new releases and articles, and up to four emails after you first download an
                    app, asking how it is going; at most one a week. Those four stop as soon as you reply. If you bought a plan, you get them
                    unless you say no, as Swiss law allows for existing customers. Anyone else gets them only after
                    ticking the box that asks for them, when signing in, on the pricing page or on the founding-user form.
                  </li>
                </ul>
                <p className="mt-4">
                  You can stop product emails at any time with the unsubscribe link in each one, with the same box on the
                  pricing page when you are signed in, or by writing to contact@mayorana.ch. We keep a record of your
                  choice, so a no stays a no. Product emails are sent in the language you were using on the site.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">How We Use Your Information</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>To answer your messages and provide support</li>
                  <li>To issue and deliver licences you buy</li>
                  <li>To contact founding users about the tools they use, as described when you sign in</li>
                  <li>To send you product emails: if you bought a plan, unless you say no; otherwise only if you ask for them</li>
                  <li>To understand which tools and pages are used, so we know what to improve</li>
                  <li>To comply with legal obligations</li>
                </ul>
                <p className="mt-4">We do not sell, trade or rent your personal data.</p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Service Providers</h2>
                <p className="mb-4">We rely on these providers, each of which processes data under its own privacy policy:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Google Firebase Authentication, and Google, Microsoft or GitHub, for sign-in with those accounts</li>
                  <li>Stripe, for payments</li>
                  <li>Brevo (Sendinblue SAS, France), to send the emails described above</li>
                  <li>
                    Anthropic, through the api0 gateway, when you ask a question in the site search (&quot;Ask
                    Mayorana&quot;): the question is sent with excerpts of our pages to Anthropic&apos;s Claude model to
                    write the answer. Your IP address is used for a daily question limit, kept in memory for that day
                    only, and the question is not stored with it.
                  </li>
                  <li>
                    The Rust Playground (play.rust-lang.org, run by the Rust project), when you click Run under a code
                    example on the blog: the example&apos;s code is sent there to be compiled and run. Nothing else is
                    sent, and nothing is sent unless you click.
                  </li>
                </ul>
                <p className="mt-4">
                  Forms, sign-in data and licences are handled by the api0 gateway (gateway.api0.ai), which we operate.
                  We may also disclose data when the law requires it, or to protect our rights or safety.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Cookies and Browser Storage</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Your light or dark theme</li>
                  <li>Your reading progress on the blog</li>
                  <li>The channel that first brought you to the site (see above)</li>
                  <li>Your sign-in session, if you sign in</li>
                </ul>
                <p className="mt-4">
                  We set no advertising cookie unless you accept one &mdash; see{' '}
                  <a href="#advertising-cookies" className={link}>Advertising Cookies</a> below. Nothing else on
                  this site tracks you across other websites.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Data Retention</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Form messages: typically 2 years, unless you ask us to delete them sooner</li>
                  <li>Your email choice: for as long as you keep your account, so we can show that you agreed or said no</li>
                  <li>Account data (downloads, reading progress): for as long as you keep your account, or until you ask us to delete it</li>
                  <li>Server logs: about two weeks</li>
                  <li>Purchase records: as long as the law requires us to keep them</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Data Security</h2>
                <p>
                  We implement appropriate technical and organizational security measures to protect your personal data
                  against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission
                  over the internet is 100% secure.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Your Rights</h2>
                <p className="mb-4">
                  Under the Swiss Federal Act on Data Protection and, where it applies, the EU General Data Protection
                  Regulation, you have the right to:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Access your personal data</li>
                  <li>Have inaccurate data corrected</li>
                  <li>Have your data deleted</li>
                  <li>Restrict or object to processing</li>
                  <li>Receive your data in a portable format</li>
                  <li>Withdraw your consent at any time</li>
                </ul>
                <p className="mt-4">To exercise any of these, write to contact@mayorana.ch.</p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">International Data Transfers</h2>
                <p>
                  We are based in Switzerland. Some of the providers above, such as Google, Microsoft, GitHub and Stripe, may process
                  data outside Switzerland, including in the United States. Such transfers rely on the safeguards those
                  providers offer under applicable data protection law. If you choose the China region in scan2fil, the
                  photos you have read are processed in China.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Children</h2>
                <p>
                  Mayorana&apos;s site and tools are meant for adults and professionals, not for children. We do not
                  knowingly collect personal data from anyone under 16. If you believe a child has given us personal data,
                  write to contact@mayorana.ch and we will delete it.
                </p>
              </section>

              <section id="advertising-cookies">
                <h2 className="text-2xl font-semibold mb-4">Advertising Cookies</h2>
                <p>
                  If you agree to it, we load the Meta (Facebook) advertising pixel. It tells us which of our ads
                  brought someone to the site and whether they went on to download a tool &mdash; we send Meta the name
                  of the build downloaded and the operating system, never your name or your email address.
                </p>
                <p className="mt-4">
                  It is off until you press &laquo;&nbsp;Accept&nbsp;&raquo; on the banner, and refusing is one click
                  with no consequence: nothing on the site changes. The pixel sets cookies and sends your IP address
                  and browser details to Meta Platforms, Inc. in the United States, which is why we ask first. Meta
                  uses that data for its own purposes as well as ours; their{' '}
                  <a
                    href="https://www.facebook.com/privacy/policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={link}
                  >
                    privacy policy
                  </a>{' '}
                  covers that.
                </p>
                <p className="mt-4">
                  To change your mind,{' '}
                  <a href="#" onClick={resetConsent} className={link}>
                    reset your choice
                  </a>{' '}
                  and the banner will ask again. Nothing else on this site tracks you across other websites.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Third-Party Links</h2>
                <p>
                  The site links to services such as GitHub, LinkedIn and WhatsApp. They have their own privacy policies,
                  and we are not responsible for their practices.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Changes to This Policy</h2>
                <p>
                  We may update this privacy policy from time to time. We will notify you of any material changes by
                  posting the new policy on this page with an updated revision date.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
                <p className="mb-4">
                  If you have any questions about this privacy policy or our data practices, please contact us:
                </p>
                <div className="bg-secondary p-4 rounded-lg">
                  <p><strong>Email:</strong> contact@mayorana.ch</p>
                  <p><strong>Address:</strong> Mayorana SARL, Switzerland</p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </LayoutTemplate>
  );
}
