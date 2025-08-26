import { parseDate } from "@shared/functions/date.functions";
import {
	AddEventIpdsFormModal,
	VitalSignFormModel,
	VitalSignIntakeIpdForm,
	VitalSignIpdFormModal,
	VitalSignOutputIpdForm,
	VitalSignUrineIpdForm
} from "../forms/vital-sign.form";
import { FormArray, FormGroup } from "@angular/forms";

export class VitalSignPayload {
	id?: number;
	is_active: number;
	vital_sign_ipd_requests: VitalSignIpdPayload[];
	other_vital_info: OtherVitalInfoPayload[];
	vital_fluid_intake: VitalFluidIntakePayload[];
	vital_fluid_output: VitalFluidOutputPayload[];
	event: EventPayload[];

	static mapFromFormModel(formData: VitalSignFormModel): VitalSignPayload {
		const payload = new VitalSignPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);
		payload.vital_sign_ipd_requests = formData.vital_sign_ipd_requests
			.filter(vitalSing => !vitalSing.isDisabledData || typeof vitalSing.isDisabledData === "undefined")
			.map(vitalSing => VitalSignIpdPayload.mapFromFormModel(vitalSing));
		payload.event = formData.event
			.filter(event => !event.isDisabledData)
			.map(event => EventPayload.mapFromFormModel(event));

		return payload;
	}
}

export class VitalSignIpdPayload {
	id: number;
	is_active: number;
	date: string;
	time: string;
	temp: string | null;
	pr: number | string | null;
	rr: number | string | null;
	sp_o2: number | string | null;
	systolic: number | string | null;
	diastolic: number | string | null;
	pain_scale: number | string | null;

	static mapFromFormModel(formData: VitalSignIpdFormModal): VitalSignIpdPayload {
		const payload = new VitalSignIpdPayload();
		payload.id = formData.id;
		payload.is_active = formData.is_active;
		payload.date =
			formData.date.split("T").length > 1
				? parseDate(formData.date.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY")
				: formData.date;
		payload.time = formData.time;
		payload.temp = formData.temp;
		payload.pr = formData.pr;
		payload.rr = formData.rr;
		payload.sp_o2 = formData.sp_o2;
		payload.systolic = formData.systolic;
		payload.diastolic = formData.diastolic;
		payload.pain_scale = formData.pain_scale;
		return payload;
	}
}

export class OtherVitalInfoPayload {
	id: number | null;
	date: string;
	urine_one: string | null;
	urine_two: string | null;
	stool_one: string | null;
	stool_two: string | null;
	diet: string | null;
	weight_one: number | null;
	weight_two: number | null;
	height_one: number | null;
	height_two: number | null;
	others_field_name: string | null;
	others_value_one: string | null;
	others_value_two: string | null;

	static mapFromFormModel(
		formData: FormArray<FormGroup<VitalSignUrineIpdForm>>["value"],
		date: string,
		customName: string | null | undefined = null
	): OtherVitalInfoPayload {
		const payload = new OtherVitalInfoPayload();

		payload.id = formData.at(0)!.id ?? null;
		payload.date = date;
		payload.urine_one = formData.at(0)!.urine ? formData.at(0)!.urine ?? null : null;
		payload.urine_two = formData.at(1)!.urine ? formData.at(1)!.urine ?? null : null;
		payload.stool_one = formData.at(0)!.stool ? formData.at(0)!.stool ?? null : null;
		payload.stool_two = formData.at(1)!.stool ? formData.at(1)!.stool ?? null : null;
		payload.diet = formData.at(0)!.diet ?? null;
		payload.weight_one = formData.at(0)!.wt ?? null;
		payload.weight_two = formData.at(1)!.wt ?? null;
		payload.height_one = formData.at(0)!.ht ?? null;
		payload.height_two = formData.at(1)!.ht ?? null;
		payload.others_field_name = customName ?? null;
		payload.others_value_one = customName ? formData.at(0)!.custom ?? null : null;
		payload.others_value_two = customName ? formData.at(1)!.custom ?? null : null;
		return payload;
	}
}

export class VitalFluidIntakePayload {
	id: number | null;
	date: string;
	oral_fluid_one: number | null;
	oral_fluid_two: number | null;
	oral_fluid_three: number | null;
	feeding_one: number | null;
	feeding_two: number | null;
	feeding_three: number | null;
	parenteral_one: number | null;
	parenteral_two: number | null;
	parenteral_three: number | null;
	others_field_name_one: string | null;
	others_field_name_two: string | null;
	others_field_one_value_one: number | null;
	others_field_one_value_two: number | null;
	others_field_one_value_three: number | null;
	others_field_two_value_one: number | null;
	others_field_two_value_two: number | null;
	others_field_two_value_three: number | null;

	static mapFromFormModel(
		formData: FormArray<FormGroup<VitalSignIntakeIpdForm>>["value"],
		date: string,
		customName1: string | null | undefined = null,
		customName2: string | null | undefined = null
	): VitalFluidIntakePayload {
		const payload = new VitalFluidIntakePayload();

		payload.id = formData.at(0)!.id ?? null;
		payload.date = date;
		payload.oral_fluid_one = formData.at(0)!.oral_fluid ?? null;
		payload.oral_fluid_two = formData.at(1)!.oral_fluid ?? null;
		payload.oral_fluid_three = formData.at(2)!.oral_fluid ?? null;
		payload.feeding_one = formData.at(0)!.feeding ?? null;
		payload.feeding_two = formData.at(1)!.feeding ?? null;
		payload.feeding_three = formData.at(2)!.feeding ?? null;
		payload.parenteral_one = formData.at(0)!.parenteral ?? null;
		payload.parenteral_two = formData.at(1)!.parenteral ?? null;
		payload.parenteral_three = formData.at(2)!.parenteral ?? null;
		payload.others_field_name_one = customName1;
		payload.others_field_name_two = customName2;
		payload.others_field_one_value_one = formData.at(0)!.intake1 ?? null;
		payload.others_field_one_value_two = formData.at(1)!.intake1 ?? null;
		payload.others_field_one_value_three = formData.at(2)!.intake1 ?? null;
		payload.others_field_two_value_one = formData.at(0)!.intake2 ?? null;
		payload.others_field_two_value_two = formData.at(1)!.intake2 ?? null;
		payload.others_field_two_value_three = formData.at(2)!.intake2 ?? null;

		return payload;
	}
}

export class VitalFluidOutputPayload {
	id: number | null;
	date: string;
	urine_one: number | null;
	urine_two: number | null;
	urine_three: number | null;
	emesis_one: number | null;
	emesis_two: number | null;
	emesis_three: number | null;
	drainage_one: number | null;
	drainage_two: number | null;
	drainage_three: number | null;
	others_field_name_one: string | null;
	others_field_name_two: string | null;
	others_field_one_value_one: number | null;
	others_field_one_value_two: number | null;
	others_field_one_value_three: number | null;
	others_field_two_value_one: number | null;
	others_field_two_value_two: number | null;
	others_field_two_value_three: number | null;

	static mapFromFormModel(
		formData: FormArray<FormGroup<VitalSignOutputIpdForm>>["value"],
		date: string,
		customName1: string | null | undefined = null,
		customName2: string | null | undefined = null
	): VitalFluidOutputPayload {
		const payload = new VitalFluidOutputPayload();

		payload.id = formData.at(0)!.id ?? null;
		payload.date = date;
		payload.urine_one = formData.at(0)!.urine ?? null;
		payload.urine_two = formData.at(1)!.urine ?? null;
		payload.urine_three = formData.at(2)!.urine ?? null;
		payload.emesis_one = formData.at(0)!.emesis ?? null;
		payload.emesis_two = formData.at(1)!.emesis ?? null;
		payload.emesis_three = formData.at(2)!.emesis ?? null;
		payload.drainage_one = formData.at(0)!.drainage ?? null;
		payload.drainage_two = formData.at(1)!.drainage ?? null;
		payload.drainage_three = formData.at(2)!.drainage ?? null;
		payload.others_field_name_one = customName1;
		payload.others_field_name_two = customName2;
		payload.others_field_one_value_one = formData.at(0)!.output1 ?? null;
		payload.others_field_one_value_two = formData.at(1)!.output1 ?? null;
		payload.others_field_one_value_three = formData.at(2)!.output1 ?? null;
		payload.others_field_two_value_one = formData.at(0)!.output2 ?? null;
		payload.others_field_two_value_two = formData.at(1)!.output2 ?? null;
		payload.others_field_two_value_three = formData.at(2)!.output2 ?? null;

		return payload;
	}
}

export class EventPayload {
	id: number;
	date: string;
	time: string;
	event_id: number;
	note: string;

	static mapFromFormModel(formData: AddEventIpdsFormModal): EventPayload {
		const payload = new EventPayload();
		payload.id = formData.id;
		payload.date =
			formData.date.split("T").length > 1
				? parseDate(formData.date.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY")
				: formData.date;
		payload.time = formData.time;
		payload.event_id = formData.event_id;
		payload.note = formData.note;
		return payload;
	}
}
