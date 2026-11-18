import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

initializeApp();

const auth = getAuth();
const db = getFirestore();
const users = db.collection('users');
const bannedCompanies = db.collection('bannedCompanies');

function requireAdmin(request) {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Faça login para continuar.');
  }
  if (request.auth.token.admin !== true) {
    throw new HttpsError('permission-denied', 'Acesso restrito à administração.');
  }
}

function parseCNPJ(value) {
  const cnpj = String(value ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^[A-Z0-9]{12}\d{2}$/.test(cnpj)) {
    throw new HttpsError('invalid-argument', 'Informe um CNPJ com formato válido.');
  }
  return cnpj;
}

function isAuthUserMissing(error) {
  return error.code === 'auth/user-not-found';
}

async function getAccountOrNull(uid) {
  try {
    return await auth.getUser(uid);
  } catch (error) {
    if (isAuthUserMissing(error)) return null;
    throw error;
  }
}

async function listAllAuthUsers() {
  const accounts = [];
  let pageToken;

  do {
    const page = await auth.listUsers(1000, pageToken);
    accounts.push(...page.users);
    pageToken = page.pageToken;
  } while (pageToken);

  return accounts;
}

export const listRegistrations = onCall(async (request) => {
  requireAdmin(request);

  const [profiles, bans, accounts] = await Promise.all([
    users.get(),
    bannedCompanies.get(),
    listAllAuthUsers(),
  ]);
  const profilesByUid = new Map(profiles.docs.map((document) => [document.id, document.data()]));
  const bannedCnpjs = new Set(bans.docs.map((document) => document.id));

  return {
    registrations: accounts.map((account) => {
      const profile = profilesByUid.get(account.uid);
      const cnpj = profile?.cnpj ?? '';
      return {
        uid: account.uid,
        name: profile?.name || account.displayName || '',
        email: account.email || profile?.email || '',
        age: profile?.age ?? null,
        cpf: profile?.cpf ?? '',
        cnpj,
        profileComplete: Boolean(profile?.name && profile?.age && profile?.cpf && cnpj),
        banned: Boolean(cnpj && bannedCnpjs.has(cnpj)),
      };
    }),
  };
});

export const banCompany = onCall(async (request) => {
  requireAdmin(request);
  const cnpj = parseCNPJ(request.data?.cnpj);
  const profiles = await users.where('cnpj', '==', cnpj).get();

  if (profiles.docs.some((profile) => profile.id === request.auth.uid)) {
    throw new HttpsError('failed-precondition', 'Não é possível banir o próprio cadastro administrativo.');
  }

  const accounts = await Promise.all(profiles.docs.map((profile) => getAccountOrNull(profile.id)));
  if (accounts.some((account) => account?.customClaims?.admin === true)) {
    throw new HttpsError('failed-precondition', 'Remova a permissão administrativa antes de banir este CNPJ.');
  }

  const banRef = bannedCompanies.doc(cnpj);
  const existingBan = await banRef.get();
  const disabledUserIds = new Set(existingBan.data()?.disabledUserIds ?? []);

  await banRef.set({
    cnpj,
    bannedBy: request.auth.uid,
    bannedAt: existingBan.data()?.bannedAt ?? FieldValue.serverTimestamp(),
    disabledUserIds: [...disabledUserIds],
  });

  for (const profile of profiles.docs) {
    try {
      const account = await auth.getUser(profile.id);
      if (!account.disabled) {
        await auth.updateUser(profile.id, { disabled: true });
        await auth.revokeRefreshTokens(profile.id);
        disabledUserIds.add(profile.id);
        await banRef.update({ disabledUserIds: [...disabledUserIds] });
      }
    } catch (error) {
      if (!isAuthUserMissing(error)) throw error;
    }
  }

  return { affectedAccounts: profiles.size };
});

export const unbanCompany = onCall(async (request) => {
  requireAdmin(request);
  const cnpj = parseCNPJ(request.data?.cnpj);
  const banRef = bannedCompanies.doc(cnpj);
  const ban = await banRef.get();

  if (!ban.exists) return { reenabledAccounts: 0 };

  let reenabledAccounts = 0;
  for (const uid of ban.data().disabledUserIds ?? []) {
    try {
      const account = await auth.getUser(uid);
      if (account.disabled) {
        await auth.updateUser(uid, { disabled: false });
        await auth.revokeRefreshTokens(uid);
        reenabledAccounts += 1;
      }
    } catch (error) {
      if (!isAuthUserMissing(error)) throw error;
    }
  }

  await banRef.delete();
  return { reenabledAccounts };
});

export const deleteCompanyRegistrations = onCall(async (request) => {
  requireAdmin(request);
  const cnpj = parseCNPJ(request.data?.cnpj);
  const profiles = await users.where('cnpj', '==', cnpj).get();

  if (profiles.docs.some((profile) => profile.id === request.auth.uid)) {
    throw new HttpsError('failed-precondition', 'Não é possível excluir o próprio cadastro administrativo.');
  }

  const accounts = await Promise.all(profiles.docs.map((profile) => getAccountOrNull(profile.id)));
  if (accounts.some((account) => account?.customClaims?.admin === true)) {
    throw new HttpsError('failed-precondition', 'Remova a permissão administrativa antes de excluir este cadastro.');
  }

  for (let index = 0; index < profiles.docs.length; index += 1) {
    if (accounts[index]) await auth.deleteUser(profiles.docs[index].id);
    await profiles.docs[index].ref.delete();
  }

  await bannedCompanies.doc(cnpj).delete();
  return { deletedAccounts: profiles.size };
});

export const deleteRegistration = onCall(async (request) => {
  requireAdmin(request);
  const uid = String(request.data?.uid ?? '');
  if (!uid || uid === request.auth.uid) {
    throw new HttpsError('invalid-argument', 'Selecione um cadastro válido para excluir.');
  }

  const account = await getAccountOrNull(uid);
  if (account?.customClaims?.admin === true) {
    throw new HttpsError('failed-precondition', 'Remova a permissão administrativa antes de excluir este cadastro.');
  }

  if (account) await auth.deleteUser(uid);
  await users.doc(uid).delete();
  return { deleted: true };
});