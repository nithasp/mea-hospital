import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { CorpPharmacyItemForm } from "@shared/models/forms/corp-pharmacy-item.form";
import { IPrescription, IPreviewCondition } from "@shared/models/interfaces/http/ICorpPharmacyItem";
import { cloneDeep } from "lodash";

@Component({
	selector: "app-prescription-template",
	templateUrl: "./prescription-template.component.html",
	styleUrls: ["./prescription-template.component.scss"]
})
export class PrescriptionTemplateComponent implements OnInit {
	@Input() prescriptionFormControl: FormGroup<CorpPharmacyItemForm>;
	@Input() opdValue: IPrescription;
	@Input() ipdValue: IPrescription;

	public opdPreviewConditionList: IPreviewCondition[];
	public ipdPreviewConditionList: IPreviewCondition[];

	ngOnInit(): void {
		this.opdPreviewConditionList = [
			{
				title: "route",
				key: "route_name",
				local_key: "route_name_local",
				isEditable: false,
				value: this.opdValue?.action_obj?.action_name ?? "",
				local_value: this.opdValue?.action_obj?.action_name_local ?? ""
			},
			{
				isEditable: true,
				value: this.getConditionValue("route", "opd"),
				local_value: this.getConditionValue("route", "opd"),
				position: "after",
				field: "route"
			},
			{
				title: "dispensing_quantity",
				key: "dispensing_qty",
				local_key: "dispensing_qty",
				isEditable: false,
				value: String(this.opdValue?.dispensing_quantity ?? ""),
				local_value: String(this.opdValue?.dispensing_quantity ?? "")
			},
			{
				isEditable: true,
				value: this.getConditionValue("dispensing_quantity", "opd"),
				local_value: this.getConditionValue("dispensing_quantity", "opd"),
				position: "after",
				field: "dispensing_quantity"
			},
			{
				title: "dispensing_unit",
				key: "dispensing_unit_name",
				local_key: "dispensing_unit_name_local",
				isEditable: false,
				value: this.opdValue?.dispensing_unit_obj?.unit_english ?? "",
				local_value: this.opdValue?.dispensing_unit_obj?.unit_local ?? ""
			},
			{
				isEditable: true,
				value: this.getConditionValue("dispensing_unit", "opd"),
				local_value: this.getConditionValue("dispensing_unit", "opd"),
				position: "after",
				field: "dispensing_unit"
			},
			{
				title: "frequency",
				key: "frequency_name",
				local_key: "frequency_name_local",
				isEditable: false,
				value: this.opdValue?.frequency_obj?.frequency_name ?? "",
				local_value: this.opdValue?.frequency_obj?.frequency_name_local ?? ""
			},
			{
				isEditable: true,
				value: this.getConditionValue("frequency", "opd"),
				local_value: this.getConditionValue("frequency", "opd"),
				position: "after",
				field: "frequency"
			},
			{
				title: "pharmacy_intake_options",
				key: "intake",
				local_key: "intake",
				isEditable: false,
				value: ""
			},
			{
				isEditable: true,
				value: this.getConditionValue("pharmacy_intake_options", "opd"),
				local_value: this.getConditionValue("pharmacy_intake_options", "opd"),
				position: "after",
				field: "pharmacy_intake_options"
			}
		];

		this.ipdPreviewConditionList = [
			{
				title: "route",
				key: "route_name",
				local_key: "route_name_local",
				isEditable: false,
				value: this.ipdValue?.action_obj?.action_name ?? "",
				local_value: this.ipdValue?.action_obj?.action_name_local ?? ""
			},
			{
				isEditable: true,
				value: this.getConditionValue("route", "ipd"),
				local_value: this.getConditionValue("route", "ipd"),
				position: "after",
				field: "route"
			},
			{
				title: "dispensing_quantity",
				key: "dispensing_qty",
				local_key: "dispensing_qty",
				isEditable: false,
				value: String(this.ipdValue?.dispensing_quantity ?? ""),
				local_value: String(this.ipdValue?.dispensing_quantity ?? "")
			},
			{
				title: "dispense_every",
				key: "dispense_every",
				local_key: "dispense_every",
				isEditable: false,
				value: this.ipdValue?.dispense_every ? `every: ${this.ipdValue?.dispense_every} days` : "",
				local_value: this.ipdValue?.dispense_every ? `ทั้งหมด: ${this.ipdValue?.dispense_every} วัน` : ""
			},
			{
				isEditable: true,
				value: this.getConditionValue("dispensing_quantity", "ipd"),
				local_value: this.getConditionValue("dispensing_quantity", "ipd"),
				position: "after",
				field: "dispensing_quantity"
			},
			{
				title: "dispensing_unit",
				key: "dispensing_unit_name",
				local_key: "dispensing_unit_name_local",
				isEditable: false,
				value: this.ipdValue?.dispensing_unit_obj?.unit_english ?? "",
				local_value: this.ipdValue?.dispensing_unit_obj?.unit_local ?? ""
			},
			{
				isEditable: true,
				value: this.getConditionValue("dispensing_unit", "ipd"),
				local_value: this.getConditionValue("dispensing_unit", "ipd"),
				position: "after",
				field: "dispensing_unit"
			},
			{
				title: "frequency",
				key: "frequency_name",
				local_key: "frequency_name_local",
				isEditable: false,
				value: this.ipdValue?.frequency_obj?.frequency_name ?? "",
				local_value: this.ipdValue?.frequency_obj?.frequency_name_local ?? ""
			},
			{
				isEditable: true,
				value: this.getConditionValue("frequency", "ipd"),
				local_value: this.getConditionValue("frequency", "ipd"),
				position: "after",
				field: "frequency"
			},
			{
				title: "pharmacy_intake_options",
				key: "intake",
				local_key: "intake",
				isEditable: false,
				value: ""
			},
			{
				isEditable: true,
				value: this.getConditionValue("pharmacy_intake_options", "ipd"),
				local_value: this.getConditionValue("pharmacy_intake_options", "ipd"),
				position: "after",
				field: "pharmacy_intake_options"
			}
		];
	}

	public opdPreviewConditionChanged(changedValue: IPreviewCondition[]) {
		this.opdPreviewConditionList = changedValue;
	}

	public ipdPreviewConditionChanged(changedValue: IPreviewCondition[]) {
		this.ipdPreviewConditionList = changedValue;
	}

	public templateCopied() {
		this.ipdPreviewConditionList = cloneDeep(this.opdPreviewConditionList);
		this.ipdPreviewConditionList.push({
			title: "dispense_every",
			key: "dispense_every",
			local_key: "dispense_every",
			isEditable: false,
			value: this.ipdValue?.dispense_every ? `every: ${this.ipdValue?.dispense_every} days` : "",
			local_value: this.ipdValue?.dispense_every ? `ทั้งหมด: ${this.ipdValue?.dispense_every} วัน` : ""
		});
	}

	private getConditionValue(key: string, type: "opd" | "ipd") {
		const controlValue =
			type === "opd"
				? this.prescriptionFormControl.controls.prescription_templates.controls.opd_prescription
				: this.prescriptionFormControl.controls.prescription_templates.controls.ipd_prescription;

		return (
			controlValue.controls.prescription_conditions.controls.find(row => row.controls.field.value === key)?.controls
				?.condition.value ?? "/"
		);
	}
}
