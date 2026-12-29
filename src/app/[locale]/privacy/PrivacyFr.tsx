'use client';

import React from 'react';
import LayoutTemplate from '@/components/layout/LayoutTemplate';
import { clearConsent } from '@/lib/consent';

const link = 'text-primary hover:underline';

// Oublier la réponse enregistrée est tout ce qui peut se faire ici : un pixel
// déjà chargé reste en place jusqu'au remplacement de la page, d'où le
// rechargement.
function resetConsent(e: React.MouseEvent) {
  e.preventDefault();
  clearConsent();
  window.location.reload();
}

export default function PrivacyFr() {
  return (
    <LayoutTemplate>
      <div className="py-20 bg-background">
        <div className="container max-w-4xl mx-auto">
          <div>
            <h1 className="text-4xl font-bold mb-6">Politique de confidentialité</h1>
            <p className="text-muted-foreground mb-8">Dernière mise à jour : 27 décembre 2026</p>

            <div className="prose prose-lg dark:prose-invert max-w-none space-y-8">
              <section>
                <h2 className="text-2xl font-semibold mb-4">Introduction</h2>
                <p>
                  Mayorana («&nbsp;nous&nbsp;») est une entreprise suisse de logiciels. Cette politique explique quelles
                  données personnelles nous collectons lorsque vous utilisez le site mayorana.ch, les outils de bureau qui
                  y sont téléchargés et l&apos;application mobile scan2fil, pourquoi nous les collectons, et ce que vous
                  pouvez nous demander d&apos;en faire.
                </p>
                <p className="mt-4">
                  api0, notre passerelle MCP, est couverte par sa propre{' '}
                  <a href="https://api0.ai/privacy" target="_blank" rel="noopener noreferrer" className={link}>
                    politique de confidentialité
                  </a>
                  , et non par celle-ci.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Les informations que vous nous donnez</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>Formulaires de contact et des utilisateurs fondateurs&nbsp;:</strong> votre nom, votre adresse
                    e-mail, votre entreprise (facultatif), le sujet choisi et votre message.
                  </li>
                  <li>
                    <strong>Connexion</strong> avec Google, Microsoft ou GitHub&nbsp;: votre adresse e-mail, votre nom et
                    l&apos;identifiant de votre compte, tels que fournis par ce service. Ou par un code envoyé à votre
                    adresse e-mail&nbsp;: alors cette adresse seulement. Les boutons de téléchargement du site
                    l&apos;exigent pour certains outils&nbsp;; pour les autres, elle est facultative.
                  </li>
                  <li>
                    <strong>Achats</strong> d&apos;une édition payante&nbsp;: votre adresse e-mail et la licence qui vous est
                    délivrée. Les données de carte sont saisies sur la page de paiement de Stripe et ne nous parviennent
                    jamais.
                  </li>
                  <li>
                    <strong>Votre choix concernant les e-mails&nbsp;:</strong> si vous souhaitez recevoir nos e-mails
                    produit, quand vous l&apos;avez indiqué, sur quelle page, et la langue du site à ce moment-là.
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Les informations collectées automatiquement</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>Journaux du serveur.</strong> Comme tout serveur web, le nôtre enregistre chaque requête&nbsp;:
                    adresse IP, heure, page ou fichier demandé, navigateur (user agent) et page d&apos;origine. Ces journaux
                    sont supprimés après environ deux semaines. Avant cela, une tâche nocturne les transforme en totaux
                    quotidiens (téléchargements par outil, sites d&apos;origine, pays)&nbsp;; ces totaux ne contiennent aucune
                    adresse IP.
                  </li>
                  <li>
                    <strong>D&apos;où vous venez.</strong> Lors de votre première visite, le site enregistre dans votre
                    navigateur le site ou la campagne qui vous a amené (par exemple une balise utm_source). Cette information
                    est ajoutée aux liens de téléchargement, afin qu&apos;un téléchargement soit attribué au canal qui vous a
                    fait connaître le site. Elle ne contient rien sur vous. Lorsque vous vous connectez, elle est envoyée
                    avec votre connexion, et nous la conservons avec votre e-mail, ainsi que les sites et applications
                    sur lesquels vous vous connectez et la date de votre dernière connexion.
                  </li>
                  <li>
                    <strong>Lorsque vous êtes connecté</strong>, nous enregistrons quels outils vous avez téléchargés, pour
                    quel système d&apos;exploitation et quand, et nous conservons une sauvegarde de votre progression de lecture
                    sur le blog.
                  </li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Les outils de bureau</h2>
                <p className="mb-4">
                  Certains outils de bureau envoient des statistiques d&apos;utilisation anonymes. C&apos;est activé par
                  défaut&nbsp;: l&apos;application vous en informe une fois, par un message en bas de sa fenêtre, et n&apos;envoie rien
                  avant que vous l&apos;ayez vu. Vous pouvez le désactiver depuis ce message ou, dans les applications qui en
                  ont, depuis leurs réglages&nbsp;; dans les deux cas, ce qui n&apos;a pas encore été envoyé est supprimé.
                  Définir DO_NOT_TRACK ou DISABLE_UPDATE_CHECK dans votre environnement le désactive dans toutes les
                  applications. Chaque envoi contient un
                  identifiant d&apos;installation aléatoire créé
                  sur votre machine, le nom et la version de l&apos;application, votre système d&apos;exploitation, ainsi que les
                  fonctionnalités utilisées et leur résultat (pour GitAgent, également le type d&apos;hébergeur Git et le
                  fournisseur d&apos;IA choisis). Ces envois nous parviennent sous forme de requêtes vers mayorana.ch&nbsp;: ils
                  figurent donc dans les journaux du serveur décrits ci-dessus, supprimés après environ deux semaines. Nous
                  ne conservons que des totaux quotidiens, jamais de chiffres par installation.
                </p>
                <p>
                  Le skill Claude de chaque outil peut rédiger un rapport de bug pour vous. Vous le relisez et l&apos;envoyez
                  vous-même&nbsp;; rien n&apos;est envoyé automatiquement.
                </p>
              </section>

              <section id="scan2fil">
                <h2 className="text-2xl font-semibold mb-4">L&apos;application mobile scan2fil</h2>
                <p className="mb-4">
                  scan2fil, pour iPhone et Android, lit la photo d&apos;un formulaire ou d&apos;une lettre et vous pose les
                  questions nécessaires pour le remplir.
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>La photo.</strong> Lorsque vous demandez à scan2fil de lire un document, la photo, réduite, est
                    envoyée via api0 au modèle d&apos;IA qu&apos;api0 utilise dans la région choisie dans l&apos;application&nbsp;:
                    l&apos;Europe sauf si vous la changez, ou la Chine. Elle est lue pour établir la liste des questions,
                    puis supprimée&nbsp;; elle n&apos;est conservée sur aucun serveur. Vos réponses, le formulaire rempli et son
                    PDF sont créés sur votre téléphone et y restent jusqu&apos;à ce que vous les partagiez vous-même.
                  </li>
                  <li>
                    <strong>Appareil photo et photos.</strong> L&apos;application n&apos;utilise l&apos;appareil photo ou votre
                    photothèque que lorsque vous touchez «&nbsp;Take a photo&nbsp;» ou «&nbsp;Choose from photos&nbsp;», et seulement pour
                    la photo que vous prenez ou choisissez.
                  </li>
                  <li>
                    <strong>Connexion</strong> avec Google ou Microsoft&nbsp;: le service communique à api0 votre adresse
                    e-mail, qui identifie votre compte et ses crédits d&apos;IA. L&apos;application conserve votre adresse
                    e-mail, votre licence et vos crédits restants sur votre téléphone.
                  </li>
                  <li>
                    <strong>L&apos;essai gratuit.</strong> Sans compte, vous pouvez lire un document. Pour le compter,
                    l&apos;application crée un identifiant aléatoire pour votre téléphone et l&apos;envoie avec cette lecture.
                    Sur iPhone, il est conservé dans le trousseau (Keychain)&nbsp;: il reste lorsque l&apos;application est
                    supprimée puis réinstallée.
                  </li>
                  <li>
                    <strong>Votre signature</strong>, si vous en dessinez une, est conservée uniquement sur votre téléphone
                    et n&apos;est apposée sur un formulaire que lorsque vous le choisissez.
                  </li>
                </ul>
                <p className="mt-4">
                  L&apos;application n&apos;affiche aucune publicité et n&apos;envoie aucune statistique d&apos;utilisation. api0
                  enregistre l&apos;utilisation de vos crédits, comme le décrit sa politique de confidentialité. Supprimer
                  l&apos;application supprime ce qu&apos;elle conserve sur votre téléphone, sauf l&apos;identifiant iPhone
                  mentionné ci-dessus. Pour faire supprimer votre compte et ses données, écrivez à contact@mayorana.ch
                  depuis l&apos;adresse avec laquelle vous vous connectez.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Les e-mails que nous envoyons</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>Les e-mails de compte</strong> sont envoyés à toute personne ayant une formule&nbsp;: votre
                    licence, les reçus, les problèmes de paiement, vos crédits mensuels et une formule sur le point de
                    prendre fin. Ils font partie du service et arrivent tant que vous avez une formule.
                  </li>
                  <li>
                    <strong>Les e-mails produit</strong> sont des conseils sur les apps, des rappels quand vos crédits
                    s&apos;épuisent, un récapitulatif mensuel des nouvelles versions et articles, et jusqu&apos;à quatre
                    e-mails après votre premier téléchargement d&apos;une app, pour savoir comment cela se passe&nbsp;; un
                    par semaine au plus. Ces quatre e-mails s&apos;arrêtent dès que vous répondez.
                    Si vous avez acheté une formule, vous les recevez sauf si vous refusez, comme le droit suisse le permet
                    pour les clients existants. Les autres personnes ne les reçoivent qu&apos;après avoir coché la case qui
                    les demande, à la connexion, sur la page des tarifs ou dans le formulaire des utilisateurs fondateurs.
                  </li>
                </ul>
                <p className="mt-4">
                  Vous pouvez arrêter les e-mails produit à tout moment avec le lien de désabonnement présent dans chacun,
                  avec la même case sur la page des tarifs lorsque vous êtes connecté, ou en écrivant à
                  contact@mayorana.ch. Nous gardons une trace de votre choix, afin qu&apos;un refus reste un refus. Les
                  e-mails produit sont envoyés dans la langue que vous utilisiez sur le site.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Utilisation de vos informations</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Répondre à vos messages et vous assister</li>
                  <li>Délivrer les licences que vous achetez</li>
                  <li>Contacter les utilisateurs fondateurs au sujet des outils qu&apos;ils utilisent, comme indiqué lors de la connexion</li>
                  <li>Vous envoyer des e-mails produit&nbsp;: si vous avez acheté une formule, sauf si vous refusez&nbsp;; sinon, uniquement si vous les demandez</li>
                  <li>Comprendre quels outils et quelles pages sont utilisés, pour savoir quoi améliorer</li>
                  <li>Respecter nos obligations légales</li>
                </ul>
                <p className="mt-4">Nous ne vendons, n&apos;échangeons ni ne louons vos données personnelles.</p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Prestataires</h2>
                <p className="mb-4">
                  Nous faisons appel aux prestataires suivants, qui traitent chacun les données selon leur propre politique
                  de confidentialité&nbsp;:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Google Firebase Authentication, ainsi que Google, Microsoft ou GitHub, pour la connexion avec ces comptes</li>
                  <li>Stripe, pour les paiements</li>
                  <li>Brevo (Sendinblue SAS, France), pour envoyer les e-mails décrits ci-dessus</li>
                  <li>
                    Anthropic, via la passerelle api0, lorsque vous posez une question dans la recherche du site
                    («&nbsp;Demander à Mayorana&nbsp;»)&nbsp;: la question est envoyée avec des extraits de nos pages au
                    modèle Claude d&apos;Anthropic, qui rédige la réponse. Votre adresse IP sert à une limite quotidienne
                    de questions, gardée en mémoire pour la journée seulement, et la question n&apos;est pas conservée
                    avec elle.
                  </li>
                  <li>
                    Le Rust Playground (play.rust-lang.org, géré par le projet Rust), lorsque vous cliquez sur Exécuter
                    sous un exemple de code du blog&nbsp;: le code de l&apos;exemple y est envoyé pour être compilé et
                    exécuté. Rien d&apos;autre n&apos;est envoyé, et rien ne l&apos;est sans votre clic.
                  </li>
                </ul>
                <p className="mt-4">
                  Les formulaires, les données de connexion et les licences sont traités par la passerelle api0
                  (gateway.api0.ai), que nous exploitons. Nous pouvons aussi communiquer des données lorsque la loi
                  l&apos;exige, ou pour protéger nos droits ou notre sécurité.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Cookies et stockage dans le navigateur</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Votre thème clair ou sombre</li>
                  <li>Votre progression de lecture sur le blog</li>
                  <li>Le canal qui vous a amené sur le site la première fois (voir ci-dessus)</li>
                  <li>Votre session de connexion, si vous vous connectez</li>
                </ul>
                <p className="mt-4">
                  Nous ne déposons aucun cookie publicitaire sans votre accord &mdash; voir{' '}
                  <a href="#advertising-cookies" className={link}>Cookies publicitaires</a> ci-dessous. Rien d&apos;autre
                  sur ce site ne vous suit d&apos;un site à l&apos;autre.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Conservation des données</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Messages des formulaires&nbsp;: en général 2 ans, sauf demande de suppression anticipée</li>
                  <li>Votre choix concernant les e-mails&nbsp;: tant que vous conservez votre compte, afin de pouvoir montrer que vous avez accepté ou refusé</li>
                  <li>Données de compte (téléchargements, progression de lecture)&nbsp;: tant que vous conservez votre compte, ou jusqu&apos;à ce que vous en demandiez la suppression</li>
                  <li>Journaux du serveur&nbsp;: environ deux semaines</li>
                  <li>Données d&apos;achat&nbsp;: aussi longtemps que la loi nous impose de les conserver</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Sécurité des données</h2>
                <p>
                  Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos données
                  personnelles contre tout accès, modification, divulgation ou destruction non autorisés. Toutefois, aucune
                  méthode de transmission sur Internet n&apos;est sûre à 100&nbsp;%.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Vos droits</h2>
                <p className="mb-4">
                  En vertu de la loi fédérale suisse sur la protection des données et, lorsqu&apos;il s&apos;applique, du règlement
                  général sur la protection des données de l&apos;UE, vous avez le droit de&nbsp;:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Accéder à vos données personnelles</li>
                  <li>Faire corriger des données inexactes</li>
                  <li>Faire supprimer vos données</li>
                  <li>Limiter le traitement ou vous y opposer</li>
                  <li>Recevoir vos données dans un format portable</li>
                  <li>Retirer votre consentement à tout moment</li>
                </ul>
                <p className="mt-4">Pour exercer ces droits, écrivez à contact@mayorana.ch.</p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Transferts internationaux</h2>
                <p>
                  Nous sommes basés en Suisse. Certains des prestataires ci-dessus, comme Google, Microsoft, GitHub et Stripe, peuvent
                  traiter des données hors de Suisse, y compris aux États-Unis. Ces transferts reposent sur les garanties que
                  ces prestataires offrent au titre du droit applicable en matière de protection des données. Si vous
                  choisissez la région Chine dans scan2fil, les photos que vous faites lire sont traitées en Chine.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Enfants</h2>
                <p>
                  Le site et les outils Mayorana s&apos;adressent aux adultes et aux professionnels, pas aux enfants. Nous ne
                  collectons pas sciemment de données personnelles de personnes de moins de 16 ans. Si vous pensez qu&apos;un
                  enfant nous a transmis des données personnelles, écrivez à contact@mayorana.ch et nous les supprimerons.
                </p>
              </section>

              <section id="advertising-cookies">
                <h2 className="text-2xl font-semibold mb-4">Cookies publicitaires</h2>
                <p>
                  Si vous l&apos;acceptez, nous chargeons le pixel publicitaire de Meta (Facebook). Il nous indique
                  quelles de nos annonces ont amené quelqu&apos;un sur le site et si cette personne a ensuite
                  téléchargé un outil &mdash; nous transmettons à Meta le nom du logiciel téléchargé et le système
                  d&apos;exploitation, jamais votre nom ni votre adresse e-mail.
                </p>
                <p className="mt-4">
                  Il reste inactif tant que vous n&apos;avez pas cliqué sur &laquo;&nbsp;Accepter&nbsp;&raquo; sur la
                  bannière, et refuser ne coûte qu&apos;un clic, sans conséquence&nbsp;: rien ne change sur le site. Le
                  pixel dépose des cookies et transmet votre adresse IP et des informations sur votre navigateur à Meta
                  Platforms, Inc. aux États-Unis, raison pour laquelle nous demandons d&apos;abord. Meta utilise ces
                  données à ses propres fins autant qu&apos;aux nôtres&nbsp;; sa{' '}
                  <a
                    href="https://www.facebook.com/privacy/policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={link}
                  >
                    politique de confidentialité
                  </a>{' '}
                  s&apos;applique.
                </p>
                <p className="mt-4">
                  Pour revenir sur votre choix,{' '}
                  <a href="#" onClick={resetConsent} className={link}>
                    réinitialisez-le
                  </a>{' '}
                  et la bannière vous le redemandera.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Liens vers des tiers</h2>
                <p>
                  Le site renvoie vers des services comme GitHub, LinkedIn et WhatsApp. Ils ont leur propre politique de
                  confidentialité, et nous ne sommes pas responsables de leurs pratiques.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Modifications de cette politique</h2>
                <p>
                  Nous pouvons mettre à jour cette politique de confidentialité de temps à autre. Nous vous informerons de
                  toute modification importante en publiant la nouvelle politique sur cette page avec une date de révision
                  mise à jour.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">Nous contacter</h2>
                <p className="mb-4">
                  Pour toute question sur cette politique de confidentialité ou sur nos pratiques en matière de données,
                  contactez-nous&nbsp;:
                </p>
                <div className="bg-secondary p-4 rounded-lg">
                  <p><strong>E-mail&nbsp;:</strong> contact@mayorana.ch</p>
                  <p><strong>Adresse&nbsp;:</strong> Mayorana SARL, Suisse</p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </LayoutTemplate>
  );
}
