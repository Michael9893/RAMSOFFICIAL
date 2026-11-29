import {
  collection,
  doc,
  onSnapshot,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase.ts';
import { getCurrentUser } from './authStore.ts';

export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  roleDescription?: string;
  office: string;
  email: string;
  phone?: string;
  photoUrl?: string; // Admin-uploaded Base64 data URL or external URL (no pre-seeded photos)
  bgTheme: 'red' | 'yellow' | 'blue' | 'slate';
  sectionGroup: string;
  unit?: string;
  isVacant?: boolean;
  order: number;
}

export interface TeamSection {
  id: string;
  title: string;
  subtitle?: string;
  members: TeamMember[];
}

const STORAGE_KEY_TEAM = 'rams_team_members_v3';

export const INITIAL_TEAM_MEMBERS: TeamMember[] = [
  // 1. Regional Director
  {
    id: 'team-gopalan',
    name: 'MARIE ANGELA S. GOPALAN',
    designation: 'Regional Director',
    roleDescription: 'Office of the Regional Director',
    office: 'Office of the Regional Director (ORD)',
    email: 'ord.fo1@dswd.gov.ph',
    bgTheme: 'blue',
    sectionGroup: 'OFFICE OF THE REGIONAL DIRECTOR & EXECUTIVE LEADERSHIP',
    order: 1,
  },
  // 2. Director III / ARDA
  {
    id: 'team-ubilas',
    name: 'MELECIO C. UBILAS, JR.',
    designation: 'Director III / ARDA',
    roleDescription: 'Assistant Regional Director for Administration',
    office: 'Office of the Assistant Regional Director for Administration',
    email: 'arda.fo1@dswd.gov.ph',
    bgTheme: 'blue',
    sectionGroup: 'OFFICE OF THE REGIONAL DIRECTOR & EXECUTIVE LEADERSHIP',
    order: 2,
  },

  // 3. SAO / AD
  {
    id: 'team-sonson',
    name: 'HERMENIGILDA L. SONSON',
    designation: 'SAO / AD',
    roleDescription: 'Supervising Administrative Officer / Administrative Division',
    office: 'Administrative Division (AD)',
    email: 'ad.fo1@dswd.gov.ph',
    bgTheme: 'blue',
    sectionGroup: 'ADMINISTRATIVE DIVISION',
    order: 3,
  },

  // 4. AO V / Head, RAMS
  {
    id: 'team-beninsig',
    name: 'CLEMCY S. BENINSIG',
    designation: 'AO V / Head, RAMS',
    roleDescription: 'Administrative Officer V / Head, RAMS',
    office: 'Records and Archives Management Section (AD-RAMS)',
    email: 'rams.fo1@dswd.gov.ph',
    bgTheme: 'blue',
    sectionGroup: 'RECORDS AND ARCHIVES MANAGEMENT SECTION (RAMS)',
    order: 4,
  },

  // 5. Records Unit
  {
    id: 'team-romero',
    name: 'NIERISSA JOY ROMERO',
    designation: 'Admin. Aide IV',
    roleDescription: 'Records Unit',
    office: 'Records Unit - AD-RAMS',
    email: 'njlromero@dswd.gov.ph',
    bgTheme: 'blue',
    sectionGroup: 'RECORDS UNIT',
    unit: 'Records Unit',
    order: 5,
  },
  {
    id: 'team-baniqued',
    name: 'MICHAEL JOHN A. BANIQUED',
    designation: 'Admin. Aide IV',
    roleDescription: 'Records Unit',
    office: 'Records Unit - AD-RAMS',
    email: 'michaelbaniqued.it@gmail.com',
    bgTheme: 'blue',
    sectionGroup: 'RECORDS UNIT',
    unit: 'Records Unit',
    order: 6,
  },

  // 6. Digitization and Information System Unit
  {
    id: 'team-binongcal',
    name: 'ROCHELLE G. BINONGCAL',
    designation: 'Admin. Assistant I',
    roleDescription: 'Digitization and Information System Unit',
    office: 'Digitization and Information System Unit - AD-RAMS',
    email: 'rgbinongcal@dswd.gov.ph',
    bgTheme: 'blue',
    sectionGroup: 'DIGITIZATION AND INFORMATION SYSTEM UNIT',
    unit: 'Digitization and Information System Unit',
    order: 7,
  },
  {
    id: 'team-reyes',
    name: 'JAN YURI C. REYES',
    designation: 'Admin. Aide IV',
    roleDescription: 'Digitization and Information System Unit',
    office: 'Digitization and Information System Unit - AD-RAMS',
    email: 'jysreyes@dswd.gov.ph',
    bgTheme: 'blue',
    sectionGroup: 'DIGITIZATION AND INFORMATION SYSTEM UNIT',
    unit: 'Digitization and Information System Unit',
    order: 8,
  },
];

function sanitizePhotoUrl(photoUrl?: string): string | undefined {
  if (!photoUrl || typeof photoUrl !== 'string') return undefined;
  const trimmed = photoUrl.trim();
  if (!trimmed || trimmed.startsWith('/assets/team/')) return undefined;
  return trimmed;
}

function mergeMembersWithInitial(storedList: Partial<TeamMember>[]): TeamMember[] {
  const existingMap = new Map(storedList.map((m) => [m.id, m]));
  return INITIAL_TEAM_MEMBERS.map((initial) => {
    const stored = existingMap.get(initial.id);
    if (!stored) return initial;
    return {
      ...initial,
      photoUrl: sanitizePhotoUrl(stored.photoUrl),
      designation: stored.designation || initial.designation,
      name: stored.name || initial.name,
      roleDescription: stored.roleDescription || initial.roleDescription,
      email: stored.email || initial.email,
      bgTheme: stored.bgTheme || initial.bgTheme,
    };
  });
}

export function getStoredTeamMembers(): TeamMember[] {
  try {
    // Clean up legacy cache key that contained pre-seeded team photos
    try {
      localStorage.removeItem('rams_team_members_v2');
    } catch {
      // ignore storage cleanup errors
    }

    const raw = localStorage.getItem(STORAGE_KEY_TEAM);
    if (!raw) return INITIAL_TEAM_MEMBERS;
    const parsed: TeamMember[] = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return mergeMembersWithInitial(parsed);
    }
    return INITIAL_TEAM_MEMBERS;
  } catch (e) {
    console.error('Failed to load stored team members:', e);
    return INITIAL_TEAM_MEMBERS;
  }
}

export function saveStoredTeamMembers(members: TeamMember[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_TEAM, JSON.stringify(members));
  } catch (e) {
    console.error('Failed to save team members:', e);
  }
}

export function subscribeToTeamMembers(onUpdate: (members: TeamMember[]) => void): () => void {
  const q = collection(db, 'teamMembers');
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onUpdate(getStoredTeamMembers());
        return;
      }
      const cloudDocs = snapshot.docs.map((d) => ({
        ...(d.data() as Partial<TeamMember>),
        id: d.id,
      }));
      const merged = mergeMembersWithInitial(cloudDocs);
      saveStoredTeamMembers(merged);
      onUpdate(merged);
    },
    (error) => {
      console.error('Firestore teamMembers listener error:', error);
    }
  );
}

function assertAdminRole(): void {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    throw new Error('Only administrators are authorized to upload or update team member photos.');
  }
}

async function persistMemberToCloud(member: TeamMember): Promise<void> {
  try {
    await setDoc(doc(db, 'teamMembers', member.id), {
      id: member.id,
      name: member.name,
      designation: member.designation,
      roleDescription: member.roleDescription || '',
      office: member.office,
      email: member.email,
      photoUrl: member.photoUrl || '',
      bgTheme: member.bgTheme,
      sectionGroup: member.sectionGroup,
      unit: member.unit || '',
      isVacant: !!member.isVacant,
      order: member.order,
    });
  } catch (e) {
    console.error('Firestore teamMember save failed:', e);
  }
}

export function updateTeamMemberPhoto(memberId: string, photoUrl: string | undefined): TeamMember[] {
  assertAdminRole();
  const current = getStoredTeamMembers();
  const cleanPhoto = sanitizePhotoUrl(photoUrl);
  const updated = current.map((m) => (m.id === memberId ? { ...m, photoUrl: cleanPhoto } : m));
  saveStoredTeamMembers(updated);

  const target = updated.find((m) => m.id === memberId);
  if (target) {
    void persistMemberToCloud(target);
  }
  return updated;
}

export function updateTeamMemberDetails(memberId: string, updates: Partial<TeamMember>): TeamMember[] {
  assertAdminRole();
  const current = getStoredTeamMembers();
  const cleanUpdates: Partial<TeamMember> = {
    ...updates,
    photoUrl: 'photoUrl' in updates ? sanitizePhotoUrl(updates.photoUrl) : undefined,
  };
  if (!('photoUrl' in updates)) {
    delete cleanUpdates.photoUrl;
  }

  const updated = current.map((m) => (m.id === memberId ? { ...m, ...cleanUpdates } : m));
  saveStoredTeamMembers(updated);

  const target = updated.find((m) => m.id === memberId);
  if (target) {
    void persistMemberToCloud(target);
  }
  return updated;
}
