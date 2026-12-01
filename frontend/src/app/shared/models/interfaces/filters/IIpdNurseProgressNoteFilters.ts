export interface IIpdNurseProgressNoteFilters {
	page_no: number;
	page_size: number;
	nurse_uuid?: string;
	admission_number: string;
	progress_note_date_range: {
		type: "exact" | "range";
		date: string;
		date_from?: string;
		date_to?: string;
	};
}
