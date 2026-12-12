// HomePage.jsx — Page d'accueil : assemble les sections, rien d'autre.
// Les données du site viennent de PublicLayout (useOutletContext).
// Une section qu'Abba a masquée dans le back-office (sections.agenda = false…) n'est pas affichée.
// Le sujet du formulaire de contact est gardé ici, car plusieurs sections peuvent le choisir
// (bouton « Réserver Abba », métiers de « Ce qu'il fait »…).
import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import ErrorState from '../components/ui/ErrorState.jsx'
import Loader from '../components/ui/Loader.jsx'
import Agenda from '../sections/Agenda/Agenda.jsx'
import Contact from '../sections/Contact/Contact.jsx'
import Gallery from '../sections/Gallery/Gallery.jsx'
import Hero from '../sections/Hero/Hero.jsx'
import Marquee from '../sections/Marquee/Marquee.jsx'
import Partners from '../sections/Partners/Partners.jsx'
import Profile from '../sections/Profile/Profile.jsx'
import Services from '../sections/Services/Services.jsx'
import Videos from '../sections/Videos/Videos.jsx'
import styles from './HomePage.module.css'

export default function HomePage() {
  const { data: site, isLoading, error, reload } = useOutletContext()
  const [contactSubject, setContactSubject] = useState('event')

  if (!site) {
    return (
      <main id="contenu" className={`container ${styles.waiting}`}>
        {isLoading && <Loader />}
        {error && <ErrorState error={error} onRetry={reload} />}
      </main>
    )
  }

  return (
    <main id="contenu">
      <Hero site={site} onChooseSubject={setContactSubject} />
      <Marquee words={site.marquee} />
      {site.sections.agenda && <Agenda onChooseSubject={setContactSubject} />}
      <Profile profile={site.profile} />
      <Services onChooseSubject={setContactSubject} />
      {site.sections.videos && <Videos socials={site.socials} />}
      {site.sections.gallery && <Gallery />}
      {site.sections.partners && <Partners />}
      <Contact site={site} subject={contactSubject} onSubjectChange={setContactSubject} />
    </main>
  )
}
