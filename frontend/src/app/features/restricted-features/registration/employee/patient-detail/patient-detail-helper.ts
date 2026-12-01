import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { RegistrationEmployeeDetailFamilyViewModel } from "@shared/models/view/registration-employee-detail.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Injectable()
export class PatientDetailHelper {
	constructor(private _translocoService: TranslocoService) {}

	getTableColumnHeaders(): Array<ITableColumn<RegistrationEmployeeDetailFamilyViewModel>> {
		const columns: Array<ITableColumn<RegistrationEmployeeDetailFamilyViewModel>> = [
			{
				columnLabel: this._translocoService.selectTranslate("data_type_code", {}, "registration"),
				valueFieldPath: ["data_type_code"],
				fieldId: "data_type_code",
				width: "128px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("relationship_with_employee", {}, "registration"),
				valueFieldPath: ["relationship_with_employee"],
				fieldId: "relationship_with_employee",
				width: "140px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("child_order", {}, "registration"),
				valueFieldPath: ["child_order"],
				fieldId: "child_order",
				width: "58px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("title", {}, "registration"),
				valueFieldPath: ["title"],
				fieldId: "title",
				width: "60px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("full_name", {}, "registration"),
				valueFieldPath: ["full_name"],
				fieldId: "full_name",
				width: "128px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("gender", {}, "registration"),
				valueFieldPath: ["gender"],
				fieldId: "gender",
				width: "42px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("birthdate", {}, "registration"),
				valueFieldPath: ["birth_date"],
				fieldId: "birthdate",
				width: "88px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("marital_status", {}, "registration"),
				valueFieldPath: ["marital_status"],
				fieldId: "marital_status",
				width: "118px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("ethnicity", {}, "registration"),
				valueFieldPath: ["ethnicity"],
				fieldId: "ethnicity",
				width: "64px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("nationality", {}, "registration"),
				valueFieldPath: ["nationality"],
				fieldId: "nationality",
				width: "64px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("family_occupation", {}, "registration"),
				valueFieldPath: ["family_occupation"],
				fieldId: "family_occupation",
				width: "108px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("effective_date_it_0021", {}, "registration"),
				valueFieldPath: ["effective_start_date_it0021"],
				fieldId: "effective_date_it_0021",
				width: "134px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("termination_date_family", {}, "registration"),
				valueFieldPath: ["termination_date_family"],
				fieldId: "termination_date_family",
				width: "248px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("termination_reason_family", {}, "registration"),
				valueFieldPath: ["termination_reason_family"],
				fieldId: "termination_reason_family",
				width: "248px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("department_code", {}, "registration"),
				valueFieldPath: ["department_code"],
				fieldId: "department_code",
				width: "112px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("national_id", {}, "registration"),
				valueFieldPath: ["national_id"],
				fieldId: "national_id",
				width: "128px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("cost_center_code", {}, "registration"),
				valueFieldPath: ["cost_center_code"],
				fieldId: "cost_center_code",
				width: "112px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("modification_date_it0021", {}, "registration"),
				valueFieldPath: ["modification_date_it0021"],
				fieldId: "modification_date_it0021",
				width: "144px"
			}
		];

		return columns;
	}
}
