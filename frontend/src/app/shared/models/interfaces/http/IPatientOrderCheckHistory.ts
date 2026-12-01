import { IFlag } from "@ui/shared-resources/interfaces/IFlag";

export interface IPatientOrderCheckHistory {
	notify: boolean;
	alert_type?: string;
	notify_message: string;
	notify_type: number;
	order_date: string;
	order_reason?: string;
  icon?: string;
  title?: string;
  additional_message?: string;
  severity?: string;
	notify_values?:
		| ISexNotifyValue
		| IChildOrderAlert
		| IDispensingQuantityALert
		| IDispensingDurationALert
		| IAcrossVisitsOrderAlert
    | IDrugInteractionAlert
    | IDrugAllergyAlert;
	show_had_form?: boolean;
	show_due_form?: boolean;
	show_psychotropic_form?: boolean;
	show_narcotic_form?: boolean;
	show_non_formulary?: boolean;
	flag_data?: IFlag;
}

export interface IPatientOrderAlert {
	alert_list: IPatientOrderCheckHistory[];
}

export interface ISexNotifyValue {
	item_name: string;
	gender: string;
}

export interface IChildOrderAlert {
	child_max_age: number;
	child_min_age: number;
	child_min_age_unit: string;
	child_max_age_unit: string;
	current_age: number;
	item_name: string;
}

export interface IDispensingQuantityALert {
	dispensing_quantity_actual: string;
	dispensing_quantity_max: number;
}

export interface IDispensingDurationALert {
	dispensing_duration_actual: string;
	dispensing_duration_max: number;
}

export interface IAcrossVisitsOrderAlert {
	drug_family: string;
	order_date: string;
	item_name: string;
	visit_uuid: string;
	visit_id: number;
}

export interface IDrugInteractionAlert {
	drug_item1: string;
	drug_item2: string;
	note: string;
  severity: string;
}

export interface IDrugAllergyAlert {
	drug_item: string;
  severity: string;
  order_date: string;
  generic_name: string;
}
