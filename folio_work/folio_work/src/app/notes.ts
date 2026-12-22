export type Note={id:string,title:string,body:string,text:string,folder:string,tags:string[],time:number,pin?:boolean,star?:boolean,trash?:boolean,cover?:string};
export type Space={notes:Note[],folders:string[],name:string};

// A fresh install starts empty. No sample notes are inserted into the user's workspace.
export function seed():Space{
  return {folders:['Personal','Work','Ideas'],name:'My Workspace',notes:[]};
}

const sampleTitles = new Set([
  'Japan Travel Guide','Weekly Goals','Design System Updates','Books to Read',
  'Product Brainstorm','Morning Routine','Studio References','Quarterly Review',
  'Lisbon Weekend','Garden Journal','Newsletter Ideas','Typography Notes'
]);

// Remove only the exact demo workspace shipped by older builds. User-created
// workspaces and notes are left untouched.
export function migrateWorkspace(input:Space):Space{
  const validNotes = Array.isArray(input.notes) ? input.notes : [];
  const validFolders = Array.isArray(input.folders) ? input.folders : ['Personal'];
  const legacyDemoNotes = validNotes.filter(note => sampleTitles.has(note.title) && /^\d+$/.test(note.id));
  const isLegacyDemoWorkspace = legacyDemoNotes.length >= 2 &&
    ['Personal','Work','Ideas','Travel','Resources'].every(folder => validFolders.includes(folder));

  return {
    ...input,
    // Remove only sample records from the old build; preserve any notes the
    // user created afterwards (their IDs are generated UUIDs).
    notes: isLegacyDemoWorkspace
      ? validNotes.filter(note => !legacyDemoNotes.includes(note))
      : validNotes,
    folders: validFolders,
    name: typeof input.name === 'string' && input.name.trim() ? input.name : 'My Workspace',
  };
}
