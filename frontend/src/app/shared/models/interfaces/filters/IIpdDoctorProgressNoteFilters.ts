export interface IIpdDoctorProgressNoteFilters {
  page_no: number;
  page_size: number;
	doctor_uuid?: string;
	hospital_uuid?: string;
  admission_number?: string | undefined;
	progress_note_date_range: {
		type: "exact" | "range";
		date: string;
		date_from?: string;
		date_to?: string;
	};
}
