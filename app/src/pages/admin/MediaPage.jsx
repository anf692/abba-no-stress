// MediaPage.jsx — Écran « Médias » (/admin/medias) : onglets Vidéos, Photos et Partenaires.
// Chaque onglet est un composant à part ; il reçoit les onglets (tabs) pour les afficher
// sur la même ligne que ses propres outils (champ de lien, bouton d'envoi…).
import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import AdminHeader from '../../components/layout/AdminHeader.jsx'
import SegmentedControl from '../../components/ui/SegmentedControl.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'
import PartnersTab from './PartnersTab.jsx'
import PhotosTab from './PhotosTab.jsx'
import VideosTab from './VideosTab.jsx'

const TABS = { videos: VideosTab, photos: PhotosTab, partners: PartnersTab }

export default function MediaPage() {
  const { t } = useLanguage()
  const { notify } = useOutletContext()
  const [tab, setTab] = useState('videos')
  const CurrentTab = TABS[tab]

  const tabs = (
    <SegmentedControl
      label={t('admin.media.tabs')}
      size="md"
      value={tab}
      onChange={setTab}
      options={Object.keys(TABS).map((key) => ({ value: key, label: t(`admin.media.${key}`) }))}
    />
  )

  return (
    <>
      <AdminHeader kicker={t('admin.media.kicker')} title={t('admin.media.title')} />
      <CurrentTab tabs={tabs} notify={notify} />
    </>
  )
}
