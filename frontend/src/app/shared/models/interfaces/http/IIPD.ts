export interface PatientAdmit {
	admission_id: number;
	admit_status: string;
}

export interface PatientCheckIn {
	booked_bed_id: number;
	visit_uuid: string;
}