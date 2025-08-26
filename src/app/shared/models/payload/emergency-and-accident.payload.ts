import { formatDate, formatLocalDateAndTimeToUTC } from "@shared/functions";
import { EmergencyAndAccidentCPRFormModel, EmergencyAndAccidentFormModel } from "../forms/emergency-and-accident.form";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";

export class EmergencyAndAccidentCPRPayload {
	id?: number;
	is_active: number;
	start_time: string;
  end_time: string;
  start_date: string;
  end_date: string | null;
  duration: string;
  perform_by: string;
  chest_compression: string;
  airway_management: string;
  medication: string;
  defibrillation: string;
  cpr_score: number | null;
  cpr_outcome: number | null;
  note: string;

	static mapFromFormModel(formData: EmergencyAndAccidentCPRFormModel): EmergencyAndAccidentCPRPayload {
		const payload = new EmergencyAndAccidentCPRPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);
		[payload.start_date, payload.start_time] = formatLocalDateAndTimeToUTC(formData.start_date, formData.start_time);
		[payload.end_date, payload.end_time] = formatLocalDateAndTimeToUTC(formData.end_date, formData.end_time);

		const duration_hours = formData?.duration_hours ?? "00";
		const duration_minutes = formData?.duration_minutes ?? "00";

		payload.duration = `${duration_hours}:${duration_minutes}`;
		payload.perform_by = formData.perform_by;
		payload.chest_compression = formData.chest_compression;
		payload.airway_management = formData.airway_management;
		payload.medication = formData.medication;
		payload.defibrillation = formData.defibrillation;
		payload.cpr_score = formData.cpr_score;
		payload.cpr_outcome = formData.cpr_outcome;
		payload.note = formData.note;

		return payload;
	}
}

export class EmergencyAndAccidentPayload {
	id?: number;
	is_active: number;
	patient_id: string;
	visit_id: string;
	start_date: string;
	start_time: string;
	end_date: string | null;
	end_time: string | null;
	patient_status: string | null;
	arrived_by: number;
	accompanied_by: string | null;
	priority: number | null;
	emergency_type: number[] | null;
	emergency_patient_status: number | null;
	accident: number;
	location: string | null;
	helmet_use: number | null;
	helmet_note: string | null;
	alcohol_consumption: number | null;
	alcohol_note: string | null;
	emergency_accident_cprs: EmergencyAndAccidentCPRPayload[];

	static mapFromFormModel(formData: EmergencyAndAccidentFormModel): EmergencyAndAccidentPayload {
		const payload = new EmergencyAndAccidentPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);
		payload.patient_id = formData.patient_id;
		payload.visit_id = formData.visit_id;
		[payload.start_date, payload.start_time] = formatLocalDateAndTimeToUTC(formData.start_date, formData.start_time);
		[payload.end_date, payload.end_time] = formatLocalDateAndTimeToUTC(formData.end_date, formData.end_time);
		payload.patient_status = formData.patient_status;
		payload.arrived_by = formData.arrived_by;
		payload.accompanied_by = formData.accompanied_by;
		payload.priority = formData.priority;
		payload.emergency_type = formData.emergency_type;
		payload.emergency_patient_status = formData.emergency_patient_status;
		payload.accident = Number(formData.accident);
		payload.location = formData.location;
		payload.helmet_use = formData.helmet_use;
		payload.helmet_note = formData.helmet_note;
		payload.alcohol_consumption = formData.alcohol_consumption;
		payload.alcohol_note = formData.alcohol_note;
		payload.emergency_accident_cprs = (formData?.emergency_accident_cprs ?? []).map(_cpr => EmergencyAndAccidentCPRPayload.mapFromFormModel(_cpr));

		return payload;
	}
}
