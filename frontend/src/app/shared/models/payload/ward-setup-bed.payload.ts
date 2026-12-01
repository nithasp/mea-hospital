import { WardSetupBedFormModel } from "../forms/ward-setup-bed.form";

export class WardSetupBedPayload {
	id?: number;
	is_active: number;
	bed_duration:string;
    bed_no:string;
    bed_id:string;
    bed_daily_charge:string;
    bed_nursing_charge:string;
    bed_hospital_charge:string;
    bed_other_charge:string;
	room_info:number;

	static mapFromFormModel(formData: WardSetupBedFormModel): WardSetupBedPayload {
		const payload = new WardSetupBedPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);
		payload.bed_duration = formData.bed_duration;
		payload.bed_no = formData.bed_no;
		payload.bed_daily_charge = formData.bed_daily_charge;
		payload.bed_hospital_charge = formData.bed_hospital_charge;
		payload.bed_nursing_charge = formData.bed_nursing_charge;
		payload.bed_other_charge = formData.bed_other_charge;
		payload.room_info = formData.room_info;

		return payload;
	}
}
