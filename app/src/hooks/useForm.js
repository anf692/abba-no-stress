// useForm.js — Valeurs et erreurs d'un formulaire, vérifiées comme le demande VALIDATION.md :
// - un champ est vérifié quand on le quitte,
// - puis à chaque frappe tant qu'il est en erreur,
// - et tous les champs à l'envoi, avec le focus sur le premier champ en erreur.
//
// Exemple :
//   const form = useForm({ email: '' }, { email: validateEmail }, { email: LIMITS.email })
//   <form ref={form.ref} onSubmit={…}>   <Field id="email" label="…" {...form.bind('email')} />
//   à l'envoi : if (form.validate().length > 0) return
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '../contexts/LanguageContext.jsx'

// "full_name" (nom du champ chez Django) → "fullName" (nom du champ ici)
const toCamel = (name) => name.replace(/_(\w)/g, (match, letter) => letter.toUpperCase())

// rules : { champ: (valeur, toutesLesValeurs) => null ou clé de message }
// limits : { champ: { min, max } } pour maxLength et le texte des messages (« {max} caractères maximum ») ;
// on peut y ajouter d'autres valeurs utiles au message, ex. { network: 'Instagram' }
export function useForm(initialValues, rules, limits = {}) {
  const { t } = useLanguage()
  // Élément <form>, pour y chercher le premier champ en erreur. ref se pose ainsi : <form ref={form.ref}>
  const formElement = useRef(null)
  const ref = useCallback((element) => {
    formElement.current = element
  }, [])
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({}) // clés de message trouvées par les règles
  const [serverErrors, setServerErrors] = useState({}) // textes renvoyés par l'API
  const [focusRequest, setFocusRequest] = useState(0)

  // Après un envoi refusé : focus sur le premier champ en erreur, dans l'ordre de la page
  useEffect(() => {
    if (focusRequest > 0) formElement.current?.querySelector('[aria-invalid="true"]')?.focus()
  }, [focusRequest])

  const check = (name, allValues) => rules[name]?.(allValues[name], allValues) ?? null

  function setValue(name, value) {
    setValues((current) => ({ ...current, [name]: value }))
    if (serverErrors[name]) setServerErrors((current) => ({ ...current, [name]: '' }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: check(name, { ...values, [name]: value }) }))
  }

  // Vérifie tous les champs. Renvoie la liste des champs en erreur (vide si tout va bien).
  function validate() {
    const found = {}
    for (const name of Object.keys(rules)) found[name] = check(name, values)
    setErrors(found)
    const invalid = Object.keys(found).filter((name) => found[name])
    if (invalid.length > 0) setFocusRequest((count) => count + 1)
    return invalid
  }

  // Erreurs 400 de l'API, ex. { full_name: "…" } : affichées sous le champ correspondant.
  // non_field_errors et detail restent dans serverErrors.nonFieldErrors / serverErrors.detail.
  function showServerErrors(fieldErrors = {}) {
    const found = {}
    for (const [name, text] of Object.entries(fieldErrors)) found[toCamel(name)] = text
    setServerErrors(found)
    setFocusRequest((count) => count + 1)
  }

  // Texte de l'erreur d'un champ, déjà traduit (ou undefined s'il n'y en a pas)
  const errorText = (name) => (errors[name] ? t(errors[name], limits[name]) : serverErrors[name] || undefined)

  // Props à poser sur un champ : <Field {...form.bind('email')} />
  const bind = (name) => ({
    value: values[name],
    maxLength: limits[name]?.max,
    error: errorText(name),
    onChange: (event) => setValue(name, event.target.value),
    onBlur: () => setErrors((current) => ({ ...current, [name]: check(name, values) })),
  })

  // Remet le formulaire à zéro (après un envoi réussi)
  function reset(newValues = initialValues) {
    setValues(newValues)
    setErrors({})
    setServerErrors({})
  }

  return { ref, values, setValue, bind, errorText, validate, showServerErrors, serverErrors, reset }
}
