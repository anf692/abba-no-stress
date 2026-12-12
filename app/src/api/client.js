// client.js — Choisit le client : faux serveur (mocks) ou vraie API Django.
// C'est le SEUL endroit qui regarde VITE_USE_MOCKS. Les services importent toujours "client".
import { USE_MOCKS } from '../config/env.js'
import { httpClient } from './httpClient.js'
import { mockClient } from './mockClient.js'

export const client = USE_MOCKS ? mockClient : httpClient
