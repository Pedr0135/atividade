import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const email = process.argv[2]?.trim();
if (!email) {
  throw new Error('Informe o e-mail de uma conta já criada no Firebase Authentication.');
}

const projectId = process.env.VITE_FIREBASE_PROJECT_ID
  || process.env.GCLOUD_PROJECT
  || process.env.GOOGLE_CLOUD_PROJECT;
if (!projectId || projectId.includes('your_')) {
  throw new Error('Defina o ID real do projeto Firebase no .env antes de promover o administrador.');
}

initializeApp({ credential: applicationDefault(), projectId });

const auth = getAuth();
const user = await auth.getUserByEmail(email);
await auth.setCustomUserClaims(user.uid, {
  ...user.customClaims,
  admin: true,
});

console.log(`Permissão administrativa concedida para ${email}. Faça login novamente para atualizar o token.`);