type ChangesetRelease = {
  name: string;
};

type ReleasePlan = {
  releases: ChangesetRelease[];
};

export type { ChangesetRelease, ReleasePlan };