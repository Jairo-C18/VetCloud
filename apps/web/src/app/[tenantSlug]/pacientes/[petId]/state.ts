export type EditPatientState = { status: "idle" | "success" | "error"; message?: string };

export const initialEditPatientState: EditPatientState = { status: "idle" };
