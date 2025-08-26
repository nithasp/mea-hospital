import { Injectable, TemplateRef } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { getTranslatedText } from "@shared/functions";
import { PatientOrderLabOrderForm } from "@shared/models/forms/patient-order-lab.form";
import {
	PatientOrderMedicationForm,
	PatientOrderMedicationOrderForm
} from "@shared/models/forms/patient-order-medication.form";
import { PatientOrderProcedureOrderForm } from "@shared/models/forms/patient-order-procedure.form";
import { PatientOrderRadiologyOrderForm } from "@shared/models/forms/patient-order-radiology.form";
import { PatientOrderSupplyOrderForm } from "@shared/models/forms/patient-order-supply.form";
import {
	LabViewModel,
	RadiologyViewModel,
	ServiceViewModel,
	SupplyViewModel
} from "@shared/models/view/medical-package.view";
import {
	WorkListOrderLabViewModel,
	WorkListOrderMedicationViewModel,
	WorkListOrderProcedureServiceViewModel,
	WorkListOrderRadiologyViewModel,
	WorkListOrderSupplyViewModel
} from "@shared/models/view/order-list.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Injectable()
export class MedicalPackagesDialogHelper {
	constructor(private _translocoService: TranslocoService) {}

	getMedicationOrderListTableColumnHeaders(): Array<ITableColumn<WorkListOrderMedicationViewModel>> {
		const columns: any = [
			{
				columnLabel: this._translocoService.selectTranslate("medication_name", {}, "opd"),
				fieldId: "itemName",
				width: "30%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("prescription", {}, "opd"),
				fieldId: "prescription",
				width: "50%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("package_qty", {}, "opd"),
				fieldId: "package_qty",
				valueFieldPath: ["package_quantity"],
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("price_baht", {}, "opd"),
				fieldId: "price",
				valueFieldPath: ["price"],
				width: "10%"
			}
		];

		return columns;
	}

	getRadiologyOrderListTableColumnHeaders(): Array<ITableColumn<WorkListOrderRadiologyViewModel>> {
		const columns: any = [
			{
				columnLabel: this._translocoService.selectTranslate("investigation_name", {}, "opd"),
				fieldId: "investigationName",
				width: "30%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("modality", {}, "opd"),
				fieldId: "modality",
				valueFieldPath: ["modality", "modality_name"],
				width: "15%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("instruction", {}, "opd"),
				fieldId: "instruction",
				valueFieldPath: ["instruction"],
				width: "35%",
				formatter: (rowData: RadiologyViewModel, colDef?: any) => {
					return getTranslatedText(
						this._translocoService,
						rowData.radiology_id.instruction_english,
						rowData.radiology_id.instruction_local
					);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("package_qty", {}, "opd"),
				fieldId: "package_qty",
				valueFieldPath: ["package_quantity"],
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("price_baht", {}, "opd"),
				fieldId: "price",
				valueFieldPath: ["price"],
				width: "10%"
			}
		];

		return columns;
	}

	getLabOrderListTableColumnHeaders(): Array<ITableColumn<WorkListOrderLabViewModel>> {
		const columns: any = [
			{
				columnLabel: this._translocoService.selectTranslate("investigation_name", {}, "opd"),
				fieldId: "investigationName",
				width: "30%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("child_item", {}, "opd"),
				fieldId: "childItem",
				width: "15%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("instruction", {}, "opd"),
				fieldId: "instruction",
				valueFieldPath: ["instruction"],
				width: "25%",
				formatter: (rowData: LabViewModel, colDef?: any) => {
					return getTranslatedText(
						this._translocoService,
						rowData.lab_item_id.instruction_english,
						rowData.lab_item_id.instruction_local
					);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("turnaround", {}, "opd"),
				fieldId: "turnaround",
				valueFieldPath: ["turn_around_time"],
				width: "10%",
				formatter: (rowData: LabViewModel, colDef?: any) => {
					return `${rowData.lab_item_id.turnaround_time ? rowData.lab_item_id.turnaround_time : "-"} ${
						rowData.lab_item_id.time_unit_obj?.name ?? "-"
					}`;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("package_qty", {}, "opd"),
				fieldId: "package_qty",
				valueFieldPath: ["package_quantity"],
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("price_baht", {}, "opd"),
				fieldId: "price",
				valueFieldPath: ["price"],
				width: "10%"
			}
		];

		return columns;
	}

	getProcedureOrderListTableColumnHeaders(): Array<ITableColumn<WorkListOrderProcedureServiceViewModel>> {
		const columns: any = [
			{
				columnLabel: this._translocoService.selectTranslate("item_name", {}, "opd"),
				fieldId: "item_name",
				width: "30%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("perform_by", {}, "opd"),
				fieldId: "perform_by",
				// valueFieldPath: ["order_type"],
				width: "15%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("instruction", {}, "opd"),
				fieldId: "instruction",
				valueFieldPath: ["instruction"],
				width: "35%",
				formatter: (rowData: ServiceViewModel, colDef?: any) => {
					return getTranslatedText(
						this._translocoService,
						rowData.service_id.instruction_english,
						rowData.service_id.instruction_local
					);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("package_qty", {}, "opd"),
				fieldId: "package_qty",
				valueFieldPath: ["package_quantity"],
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("price_baht", {}, "opd"),
				fieldId: "price",
				valueFieldPath: ["price"],
				width: "10%"
			}
		];

		return columns;
	}

	getSupplyOrderListTableColumnHeaders(): Array<ITableColumn<WorkListOrderSupplyViewModel>> {
		const columns: any = [
			{
				columnLabel: this._translocoService.selectTranslate("item_name", {}, "opd"),
				fieldId: "item_name",
				width: "30%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("supply_type", {}, "opd"),
				fieldId: "supply_type",
				valueFieldPath: ["supply_type"],
				width: "15%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("instruction", {}, "opd"),
				fieldId: "instruction",
				valueFieldPath: ["instruction"],
				width: "35%",
				formatter: (rowData: SupplyViewModel, colDef?: any) => {
					return getTranslatedText(
						this._translocoService,
						rowData.supply_master.instruction,
						rowData.supply_master.instruction_local
					);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("package_qty", {}, "opd"),
				fieldId: "package_qty",
				valueFieldPath: ["package_quantity"],
				width: "10%"
			},
			{
				columnLabel: this._translocoService.selectTranslate("price_baht", {}, "opd"),
				fieldId: "price",
				valueFieldPath: ["price"],
				width: "10%"
			}
		];

		return columns;
	}

	getMedicationOrderTableColumnHeaders(
		orderQtyTemplate: TemplateRef<any>
	): Array<ITableColumn<FormGroup<PatientOrderMedicationOrderForm>>> {
		const columns: Array<ITableColumn<FormGroup<PatientOrderMedicationOrderForm>>> = [
			{
				columnLabel: this._translocoService.selectTranslate("medication_name", {}, "opd"),
				fieldId: "drug_item_id",
				width: "20%",
				class: (rowData: any, colDef?: any): string => {
					return `${
						rowData?.value?.meta_data?.remaining_quantity && rowData.value.meta_data.package_complete_status === 0
							? "[&_app-select]:!pointer-events-none"
							: "view-mode !pointer-events-none"
					}`;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("prescription_template", {}, "opd"),
				fieldId: "prescription_item",
				width: "40%",
				class: (rowData: any, colDef?: any): string => {
					return `[&:not(th)]:!pt-[18px] ${
						rowData?.value?.meta_data?.remaining_quantity && rowData.value.meta_data.package_complete_status === 0
							? ""
							: "view-mode !pointer-events-none"
					}`;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("outlet", {}, "opd"),
				fieldId: "outlet",
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return `[&:not(th)]:!pt-[18px] ${
						rowData?.value?.meta_data?.remaining_quantity && rowData.value.meta_data.package_complete_status === 0
							? ""
							: "view-mode !pointer-events-none"
					}`;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("remaining_qty", {}, "opd"),
				fieldId: "remaining_qty",
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none text-center";
				},
				formatter: (rowData: FormGroup<any>, colDef?: any) => {
					return rowData.value.meta_data.remaining_quantity;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("package_qty", {}, "opd"),
				fieldId: "package_qty",
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none text-center";
				},
				formatter: (rowData: FormGroup<any>, colDef?: any) => {
					return rowData.value.meta_data.package_quantity;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("order_qty", {}, "opd"),
				fieldId: "order_qty",
				cellTemplate: orderQtyTemplate,
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return rowData?.value?.meta_data?.remaining_quantity && rowData.value.meta_data.package_complete_status === 0
						? "[&:not(th)]:!pt-[18px]"
						: "";
				}
			}
		];

		return columns;
	}

	getRadiologyOrderTableColumnHeaders(
		orderQtyTemplate: TemplateRef<any>
	): Array<ITableColumn<FormGroup<PatientOrderRadiologyOrderForm>>> {
		const columns: Array<ITableColumn<FormGroup<PatientOrderRadiologyOrderForm>>> = [
			{
				columnLabel: this._translocoService.selectTranslate("investigation_name", {}, "opd"),
				fieldId: "radiology_id",
				width: "20%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("modality", {}, "opd"),
				fieldId: "modality_name",
				width: "15%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("instruction", {}, "opd"),
				fieldId: "instruction",
				width: "35%",
				class: (rowData: any, colDef?: any): string => {
					return `${
						rowData?.value?.meta_data?.remaining_quantity && rowData.value.meta_data.package_complete_status === 0
							? ""
							: "view-mode"
					}`;
				}
			},
			// {
			// 	columnLabel: this._translocoService.selectTranslate("outlet", {}, "opd"),
			// 	fieldId: "outlet",
			// 	width: "10%",
			// 	class: (rowData: any, colDef?: any): string => {
			// 		return "view-mode !pointer-events-none";
			// 	}
			// },
			{
				columnLabel: this._translocoService.selectTranslate("remaining_qty", {}, "opd"),
				fieldId: "remaining_qty",
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none text-center";
				},
				formatter: (rowData: FormGroup<any>, colDef?: any) => {
					return rowData.value.meta_data.remaining_quantity;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("package_qty", {}, "opd"),
				fieldId: "package_qty",
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none text-center";
				},
				formatter: (rowData: FormGroup<any>, colDef?: any) => {
					return rowData.value.meta_data.package_quantity;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("order_qty", {}, "opd"),
				fieldId: "order_qty",
				cellTemplate: orderQtyTemplate,
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return rowData?.value?.meta_data?.remaining_quantity && rowData.value.meta_data.package_complete_status === 0
						? "[&:not(th)]:!pt-[18px]"
						: "";
				}
			}
		];

		return columns;
	}

	getLabOrderTableColumnHeaders(
		orderQtyTemplate: TemplateRef<any>
	): Array<ITableColumn<FormGroup<PatientOrderLabOrderForm>>> {
		const columns: Array<ITableColumn<FormGroup<PatientOrderLabOrderForm>>> = [
			{
				columnLabel: this._translocoService.selectTranslate("investigation_name", {}, "opd"),
				fieldId: "investigation_name",
				width: "20%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("child_item", {}, "opd"),
				fieldId: "child_item",
				width: "15%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("instruction", {}, "opd"),
				fieldId: "instruction",
				width: "30%",
				class: (rowData: any, colDef?: any): string => {
					return `${
						rowData?.value?.meta_data?.remaining_quantity && rowData.value.meta_data.package_complete_status === 0
							? ""
							: "view-mode"
					}`;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("turnaround", {}, "opd"),
				fieldId: "turnaround",
				width: "5%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none";
				}
			},
			// {
			// 	columnLabel: this._translocoService.selectTranslate("outlet", {}, "opd"),
			// 	fieldId: "outlet",
			// 	width: "10%",
			// 	class: (rowData: any, colDef?: any): string => {
			// 		return "view-mode !pointer-events-none";
			// 	}
			// },
			{
				columnLabel: this._translocoService.selectTranslate("remaining_qty", {}, "opd"),
				fieldId: "remaining_qty",
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none text-center";
				},
				formatter: (rowData: FormGroup<any>, colDef?: any) => {
					return rowData.value.meta_data.remaining_quantity;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("package_qty", {}, "opd"),
				fieldId: "package_qty",
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none text-center";
				},
				formatter: (rowData: FormGroup<any>, colDef?: any) => {
					return rowData.value.meta_data.package_quantity;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("order_qty", {}, "opd"),
				fieldId: "order_qty",
				cellTemplate: orderQtyTemplate,
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return rowData?.value?.meta_data?.remaining_quantity && rowData.value.meta_data.package_complete_status === 0
						? "[&:not(th)]:!pt-[18px]"
						: "";
				}
			}
		];

		return columns;
	}

	getProcedureAndServiceOrderTableColumnHeaders(
		orderQtyTemplate: TemplateRef<any>
	): Array<ITableColumn<FormGroup<PatientOrderProcedureOrderForm>>> {
		const columns: Array<ITableColumn<FormGroup<PatientOrderProcedureOrderForm>>> = [
			{
				columnLabel: this._translocoService.selectTranslate("procedures_services", {}, "opd"),
				fieldId: "procedure_id",
				width: "20%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("perform_by", {}, "opd"),
				fieldId: "assigned_id",
				width: "15%",
				class: (rowData: any, colDef?: any): string => {
					return `${
						rowData?.value?.meta_data?.remaining_quantity && rowData.value.meta_data.package_complete_status === 0
							? ""
							: "view-mode"
					}`;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("instruction", {}, "opd"),
				fieldId: "instruction",
				width: "35%",
				class: (rowData: any, colDef?: any): string => {
					return `${
						rowData?.value?.meta_data?.remaining_quantity && rowData.value.meta_data.package_complete_status === 0
							? ""
							: "view-mode"
					}`;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("remaining_qty", {}, "opd"),
				fieldId: "remaining_qty",
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none text-center";
				},
				formatter: (rowData: FormGroup<any>, colDef?: any) => {
					return rowData.value.meta_data.remaining_quantity;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("package_qty", {}, "opd"),
				fieldId: "package_qty",
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none text-center";
				},
				formatter: (rowData: FormGroup<any>, colDef?: any) => {
					return rowData.value.meta_data.package_quantity;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("order_qty", {}, "opd"),
				fieldId: "order_qty",
				cellTemplate: orderQtyTemplate,
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return rowData?.value?.meta_data?.remaining_quantity && rowData.value.meta_data.package_complete_status === 0
						? "[&:not(th)]:!pt-[18px]"
						: "";
				}
			}
		];

		return columns;
	}

	getSupplyOrderTableColumnHeaders(
		orderQtyTemplate: TemplateRef<any>
	): Array<ITableColumn<FormGroup<PatientOrderSupplyOrderForm>>> {
		const columns: Array<ITableColumn<FormGroup<PatientOrderSupplyOrderForm>>> = [
			{
				columnLabel: this._translocoService.selectTranslate("item_name", {}, "opd"),
				fieldId: "supply_master",
				width: "20%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("supply_type", {}, "opd"),
				fieldId: "supply_type",
				width: "15%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("instruction", {}, "opd"),
				fieldId: "instruction",
				width: "25%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("outlet", {}, "opd"),
				fieldId: "outlet_view",
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("remaining_qty", {}, "opd"),
				fieldId: "remaining_qty",
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none text-center";
				},
				formatter: (rowData: FormGroup<any>, colDef?: any) => {
					return rowData.value.meta_data.remaining_quantity;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("package_qty", {}, "opd"),
				fieldId: "package_qty",
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return "view-mode !pointer-events-none text-center";
				},
				formatter: (rowData: FormGroup<any>, colDef?: any) => {
					return rowData.value.meta_data.package_quantity;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("order_qty", {}, "opd"),
				fieldId: "order_qty",
				cellTemplate: orderQtyTemplate,
				width: "10%",
				class: (rowData: any, colDef?: any): string => {
					return rowData?.value?.meta_data?.remaining_quantity && rowData.value.meta_data.package_complete_status === 0
						? "[&:not(th)]:!pt-[18px]"
						: "";
				}
			}
		];

		return columns;
	}
}
