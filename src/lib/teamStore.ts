export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  roleDescription?: string;
  office: string;
  email: string;
  phone?: string;
  photoUrl?: string; // Base64 data URL or external URL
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

const STORAGE_KEY_TEAM = 'rams_team_members_v2';

export const INITIAL_TEAM_MEMBERS: TeamMember[] = [
  // 1. Executive Leadership
  {
    id: 'team-gopalan',
    name: 'MARIA ANGELA S. GOPALAN',
    designation: 'Regional Director',
    roleDescription: 'Head of Agency / Regional Executive Director',
    office: 'Office of the Regional Director (ORD)',
    email: 'ord.fo1@dswd.gov.ph',
    bgTheme: 'red',
    sectionGroup: 'OFFICE OF THE REGIONAL DIRECTOR & EXECUTIVE LEADERSHIP',
    order: 1,
  },
  {
    id: 'team-ubilas',
    name: 'MELECIO C. UBILAS, JR.',
    designation: 'Assistant Regional Director for Administration',
    roleDescription: 'Office of the ARDA',
    office: 'Office of the Assistant Regional Director for Administration',
    email: 'arda.fo1@dswd.gov.ph',
    bgTheme: 'red',
    sectionGroup: 'OFFICE OF THE REGIONAL DIRECTOR & EXECUTIVE LEADERSHIP',
    order: 2,
  },

  // 2. Administrative Division Leadership
  {
    id: 'team-sonson',
    name: 'HERMINIGILDA A. SONSON',
    designation: 'Supervising Administrative Officer, AD',
    roleDescription: 'Division Chief / Supervising Administrative Officer',
    office: 'Administrative Division (AD)',
    email: 'ad.fo1@dswd.gov.ph',
    bgTheme: 'red',
    sectionGroup: 'ADMINISTRATIVE DIVISION',
    order: 3,
  },

  // 3. Records and Archives Management Section Head
  {
    id: 'team-beninsig',
    name: 'CLEMCY S. BENINSIG',
    designation: 'AOV / Head, RAMS',
    roleDescription: 'Administrative Officer V / Head, RAMS',
    office: 'Records and Archives Management Section (AD-RAMS)',
    email: 'rams.fo1@dswd.gov.ph',
    bgTheme: 'red',
    sectionGroup: 'RECORDS AND ARCHIVES MANAGEMENT SECTION (RAMS)',
    order: 4,
  },

  // 4. Records Unit
  {
    id: 'team-romero',
    name: 'NIERISSA JOY ROMERO',
    designation: 'Admin. Aide IV',
    roleDescription: 'Records Unit',
    office: 'Records Unit - AD-RAMS',
    email: 'njlromero@dswd.gov.ph',
    photoUrl: '/assets/team/nierissa_romero.png',
    bgTheme: 'red',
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
    photoUrl: '/assets/team/michael_baniqued.png',
    bgTheme: 'red',
    sectionGroup: 'RECORDS UNIT',
    unit: 'Records Unit',
    order: 6,
  },

  // 5. Archival Unit
  {
    id: 'team-vacant',
    name: '(Vacant)',
    designation: 'Archival Unit',
    roleDescription: 'Position Currently Vacant',
    office: 'Archival Unit - AD-RAMS',
    email: 'rams.fo1@dswd.gov.ph',
    bgTheme: 'slate',
    sectionGroup: 'ARCHIVAL UNIT',
    unit: 'Archival Unit',
    isVacant: true,
    order: 7,
  },

  // 6. Information and Digitization Unit
  {
    id: 'team-binongcal',
    name: 'ROCHELLE G. BINONGCAL',
    designation: 'Admin. Assistant I',
    roleDescription: 'Information and Digitization Unit',
    office: 'Information and Digitization Unit - AD-RAMS',
    email: 'rgbinongcal@dswd.gov.ph',
    photoUrl: '/assets/team/rochelle_binongcal.png',
    bgTheme: 'red',
    sectionGroup: 'INFORMATION AND DIGITIZATION UNIT',
    unit: 'Information and Digitization Unit',
    order: 8,
  },
  {
    id: 'team-reyes',
    name: 'JAN YURI C. REYES',
    designation: 'Admin. Aide IV',
    roleDescription: 'Information and Digitization Unit',
    office: 'Information and Digitization Unit - AD-RAMS',
    email: 'jysreyes@dswd.gov.ph',
    photoUrl: '/assets/team/jan_yuri_reyes.png',
    bgTheme: 'red',
    sectionGroup: 'INFORMATION AND DIGITIZATION UNIT',
    unit: 'Information and Digitization Unit',
    order: 9,
  },
];

export function getStoredTeamMembers(): TeamMember[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TEAM);
    if (!raw) return INITIAL_TEAM_MEMBERS;
    const parsed: TeamMember[] = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const existingMap = new Map(parsed.map((m) => [m.id, m]));
      return INITIAL_TEAM_MEMBERS.map((initial) => {
        const stored = existingMap.get(initial.id);
        if (stored) {
          return {
            ...initial,
            // Keep admin-updated custom photo if set
            photoUrl: stored.photoUrl || initial.photoUrl,
            // Keep admin-edited fields if user updated them via admin modal
            designation: stored.designation || initial.designation,
            name: stored.name || initial.name,
            roleDescription: stored.roleDescription || initial.roleDescription,
            email: stored.email || initial.email,
          };
        }
        return initial;
      });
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

export function updateTeamMemberPhoto(memberId: string, photoUrl: string | undefined): TeamMember[] {
  const current = getStoredTeamMembers();
  const updated = current.map((m) => (m.id === memberId ? { ...m, photoUrl } : m));
  saveStoredTeamMembers(updated);
  return updated;
}

export function updateTeamMemberDetails(memberId: string, updates: Partial<TeamMember>): TeamMember[] {
  const current = getStoredTeamMembers();
  const updated = current.map((m) => (m.id === memberId ? { ...m, ...updates } : m));
  saveStoredTeamMembers(updated);
  return updated;
}
