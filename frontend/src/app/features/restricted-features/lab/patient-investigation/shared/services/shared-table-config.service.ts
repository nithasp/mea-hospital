// shared-table-config.service.ts
import { of } from "rxjs";

import { Injectable } from "@angular/core";

@Injectable({
	providedIn: "root"
})
export class SharedTableConfigService {
	constructor() {}

	setTableConfig(
		doctorTemplate: any,
		queueTemplate: any,
		modalityTemplate: any,
		examinationTemplate: any,
		actionTemplate: any
	) {
		return [
			{
				columnLabel: of("Visit Type"),
				valueFieldPath: ["visit_type"],
				fieldId: "visit_type",
				width: "12%",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Patient ID"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				width: "12%",
				visible: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: of("Patient Name"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				width: "12%",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Doctor"),
				valueFieldPath: ["requester_name"],
				fieldId: "requester_name",
				width: "12%",
				visible: true,
				show: true
				// cellTemplate: this.doctorTemplate
			},
			{
				columnLabel: of("Department"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name",
				width: "12%",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Payer Type"),
				valueFieldPath: ["payer_type_name"],
				fieldId: "payer_type_name",
				width: "8%",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Date Time"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				width: "12%",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Queue"),
				valueFieldPath: ["queue"],
				fieldId: "queue",
				width: "8%",
				// cellTemplate: this.queueTemplate,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Investigation Class"),
				valueFieldPath: ["investigation_class"],
				fieldId: "modality",
				// cellTemplate: this.modalityTemplate,
				width: "8%",
				class: "no-padding",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Investigation Name"),
				valueFieldPath: ["investigation_name"],
				fieldId: "investigation_name",
				// cellTemplate: this.examinationTemplate,
				width: "12%",
				class: "no-padding",
				visible: true,
				show: true
			},
			{
				columnLabel: of("Action"),
				valueFieldPath: null,
				fieldId: "action",
				width: "120px",
				// cellTemplate: this.action,
				pinned: "center",
				show: true,
				disabled: true
			}
		];
	}
}
