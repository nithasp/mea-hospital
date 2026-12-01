import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { formatChipset, formatLocalDateTime } from "@shared/functions";
import { WorkListOrderMedicationViewModel } from "@shared/models/view/order-list.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import {
	ITableColumn,
	ITableRowDisabler,
	ITableRowSelectionFormatter
} from "@ui/tables/generic-table/model/generic-table.model";
import { IPDPharmacyWrapperService } from "../../../../../../../shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IIPDPharmacyMedProfile } from "@shared/models/interfaces/http/IIPDPharmacyMedProfile";

import { IPDPharmacyMedProfileViewModel } from "@shared/models/view/medProfile.view";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { IPDPharmacyDosageForm, IPDPharmacyDosageFormArray } from "@shared/models/forms/IPDPharmacyDosage.from";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ICorpCatalogPrescriptionCode } from "@shared/models/interfaces/http/ICorpCatalogPrescriptionCode";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { MedicationPrescriptionForm } from "@shared/models/forms/patient-order-medication-prescription.form";
import { OPDPharmacyStatusEnum } from "@shared/enums/phamracy-opd.enum";
import { PatientOrderMedicationPayload } from "@shared/models/payload/patient-order-medication.payload";
import { isArray } from "lodash";

@Component({
	selector: "app-med-profile",
	templateUrl: "./med-profile.component.html",
	styleUrls: ["./med-profile.component.scss"]
})
export class MedProfileComponent extends BaseComponent implements AfterViewInit, OnChanges {
	@Input() MedProfileForm: FormArray<FormGroup>;
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};
	@Input() rowResourceSelection: SelectionModel<IIPDPharmacyMedProfile> = new SelectionModel<IIPDPharmacyMedProfile>(
		true,
		[],
		false,
		(o1, o2) => o1.order_item_id === o2.order_item_id
	);
	@Input() medProfileMedicationOrder: IPDPharmacyMedProfileViewModel[] = [];
	@Input() dosageFormArray: FormGroup<IPDPharmacyDosageFormArray>;
	@Input() isAddToOrder: boolean;
	@Input() medProfileRowDisabler: ITableRowDisabler = {};
	@Input() isLoading: boolean = false;

	@Output() emitAddToOrder: EventEmitter<FormGroup<IPDPharmacyDosageFormArray>> = new EventEmitter<
		FormGroup<IPDPharmacyDosageFormArray>
	>();
	@Output() medicationUpdate: EventEmitter<any> = new EventEmitter<any>();
	@Output() rowSelectionChanged = new EventEmitter<any>();
	@Output() offMedicationEvent = new EventEmitter<any>();

	public columns: ITableColumn<WorkListOrderMedicationViewModel>[] = [];
	public orderTypeEnum = OrderTypeEnum;
	public patientOrderStatusEnum = PatientOrderStatusEnum;
	public prescriptionCodeFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		search_in: "prescription_code"
	};

	constructor(
		private translocoService: TranslocoService,
		private ipdPharmacyWrapperService: IPDPharmacyWrapperService
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["isAddToOrder"] && !changes["isAddToOrder"].firstChange) {
			this.emittingAddToOrder();
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	get dosageForm(): FormArray<FormGroup<IPDPharmacyDosageForm>> {
		return this.dosageFormArray.controls.items;
	}

	public rowResourceSelectionChanged(data: any[]): void {
		this.rowSelectionChanged.emit(data);
	}

	private setMedicationFormatter() {
		this.rowResourceSelection.clear();
	}

	public emittingAddToOrder() {
		this.dosageFormArray.markAllAsTouched();
		if (this.dosageFormArray.invalid) {
			return;
		}
		this.emitAddToOrder.emit(this.dosageFormArray);
	}
	public getStatus(status: string): Status {
		switch (status) {
			case this.orderTypeEnum.CONTINUE:
				return StatusEnum.purple;
			case this.orderTypeEnum.ONE_DAY:
				return StatusEnum.cyan;
			case this.orderTypeEnum.STATS:
				return StatusEnum.error;
			case this.orderTypeEnum.HOME_MED:
				return StatusEnum.danger;
			default:
				return StatusEnum.none;
		}
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("no", {}, "pharmacy"),
				fieldId: "no"
			},
			{
				columnLabel: this.translocoService.selectTranslate("medication_name", {}, "pharmacy"),
				fieldId: "medication_name",
				width: "300px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_type", {}, "pharmacy"),
				valueFieldPath: ["order_type", "name"],
				fieldId: "orderType"
			},
			{
				columnLabel: this.translocoService.selectTranslate("prescription_template", {}, "pharmacy"),
				fieldId: "prescription"
			},
			{
				columnLabel: this.translocoService.selectTranslate("first_dose", {}, "pharmacy"),
				fieldId: "firstDose"
			},
			{
				columnLabel: this.translocoService.selectTranslate("next_dose", {}, "pharmacy"),
				fieldId: "nextDose"
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "pharmacy"),
				valueFieldPath: ["start_date_time"],
				fieldId: "startDateTime"
			},
			{
				columnLabel: this.translocoService.selectTranslate("end_date", {}, "pharmacy"),
				fieldId: "endDateTime",
				formatter(rowData: IPDPharmacyMedProfileViewModel, colDef) {
					if (rowData.is_off) {
						return rowData.off_date_time;
					} else if (rowData.order_type?.name !== "Continue") {
						return rowData.end_date_time ?? rowData.start_date_time;
					}
					return rowData.end_date_time;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("ordering_doctor", {}, "pharmacy"),
				fieldId: "orderDoctor"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "pharmacy"),
				fieldId: "action"
			}
		];
	}

	public formatLocalDateTimeFn(data: string) {
		return formatLocalDateTime(data);
	}

	public formattedPrescriptionTemplate(data: WorkListOrderMedicationViewModel): IChipSet[] {
		const chipArr = data.prescription_item.map(prescription => {
			return `${prescription.route_action_id.action_name ?? ""} ${prescription?.conditions[0]?.condition ?? "/"}
                ${prescription.prescription_quantity ?? ""} ${prescription?.conditions[1]?.condition ?? "/"}
                ${prescription.frequency_id.frequency_name ?? ""}
               `;
		});
		const templateArray: IChipSet[] = [];
		chipArr.map(item => {
			templateArray.push({
				id: item.toString(),
				value: item
			});
		});
		return templateArray;
	}

	public prescriptionCodeApi = (filters: ICommonFiltersV2 | any) => {
		return this.ipdPharmacyWrapperService.getAutoCompletePrescriptionCode(filters);
	};

	public prescriptionChanged(
		selectedData: AutoCompleteOption<ICorpCatalogPrescriptionCode> | AutoCompleteOption<ICorpCatalogPrescriptionCode>[],
		index: number,
		templateIndex: number
	) { }

	public getSelectedPrescriptionTag(prescriptionForm: FormGroup<MedicationPrescriptionForm>) {
		return prescriptionForm.controls.prescription_template.value
			? [
				{
					id: prescriptionForm.controls.prescription_template.value,
					value: prescriptionForm.controls.prescription_template.value,
					data: { prescription_template: prescriptionForm.controls.prescription_template.value }
				}
			]
			: [];
	}

	public prescriptionCodeFreeText(value: string) {
		return { id: null, value: value, data: { prescription_template: value } };
	}

	public formatKeywordData(row: any) {
		if (!row?.prescription_template) {
			const chipArr = [
				row.route_obj.action_name,
				`${row.dispensing_qty} ${row.dispensing_unit_obj.unit_english ?? ""}`,
				row.frequency_obj.frequency_name,
				`${row.intake_list_obj.intake_name}: ${row.intake_list_obj.intake_option_value
					.map((row: any) => row.intake_option_name)
					.join(",")}`
			];
			return formatChipset(chipArr ?? []);
		} else {
			return formatChipset([]);
		}
	}

	public medicationDurationChange(index: number, templateIndex: number) {
		const rowsData = this.dosageForm.at(index).controls;

		if (!rowsData.order_item_id.value) return;
		const currentRowData = rowsData.prescriptionItems.at(templateIndex);
		currentRowData.controls.medication_item_quantity.setValue(
			(currentRowData.controls.medication_item_duration.value ?? 0) *
			(currentRowData.controls.prescription_quantity.value ?? 1) *
			(currentRowData.controls.frequency_quantity.value ?? 1)
		);

		// this.updateClicked.emit();
		// if (this.mode === "add") {
		// 	this.checkMaxAlert(index, templateIndex);
		// }
	}

	public valueUpdated(index: number) {
		const medicationItem = this.medProfileMedicationOrder[index];
		const prescriptionItem = this.dosageForm.at(index).controls.prescriptionItems.getRawValue();
		const payload = {
			medication: {
				items: [
					{
						order_item_id: medicationItem.order_item_id,
						medication_item_type: medicationItem.medication_item_type.id,
						drug_item_id: medicationItem.drug_item_id.id,
						prescription_item:
							prescriptionItem.map(row => {
								const mappedData = {
									prescription_code_id: row.prescription_code_id,
									route_action_id: row.route_action_id,
									intake_id: row.intake_id,
									intake_options: row?.intake_options?.map(row => ({ intake_option_id: row })) ?? [],
									frequency_id: row.frequency_id,
									prescription_unit: row.prescription_unit ?? 0,
									prescription_quantity: row.prescription_quantity ?? 0,
									dispense_every: row.dispense_every,
									medication_item_duration: row.medication_item_duration ?? 0,
									medication_item_quantity: row.medication_item_quantity ?? 0,
									medication_item_unit: row.medication_item_unit ?? 0,
									conditions: row.conditions,
									item_id: row.item_id,
									prescription_template: row.prescription_template
								};
								return mappedData as any;
							}) ?? [],
						outlet_id: medicationItem.outlet_id.id,
						price: medicationItem.price,
						order_alert: medicationItem.order_alert,
						order_item_status: medicationItem.order_item_status,
						item_id: medicationItem.item_id,
						due_medication_request: {
							due_consent: "A",
							due_support_reason_request: medicationItem.due_medication_request.due_support_reasons.map(item => {
								return { support_id: item.support_id.id };
							}),
							indication_reason: medicationItem.due_medication_request.indication_reason,
							item_id: medicationItem.due_medication_request.item_id
						} as any,
						order_reason: isArray(medicationItem.order_reason) ? medicationItem.order_reason : [],
						psychotropic_consent: medicationItem.psychotropic_consent,
						narcotic_consent: medicationItem.narcotic_consent,
						drug_consent: medicationItem.drug_consent
					}
				]
			}
		};
		this.medicationUpdate.emit({ order_id: medicationItem.order_id, payload: payload });
	}

	public getISPrescriptionTemplate(status: string): boolean {
		if (
			status === OPDPharmacyStatusEnum.VERIFY ||
			status === OPDPharmacyStatusEnum.OPEN ||
			status === OPDPharmacyStatusEnum.PREPARE ||
			status === OPDPharmacyStatusEnum.PASS_FROM
		) {
			return false;
		} else {
			return true;
		}
	}

	public offMedication(rowData: IPDPharmacyMedProfileViewModel) {
		const payload = {
			type: "Medication",
			order_item_id: rowData.order_item_id,
			is_off: 1
		};
		this.offMedicationEvent.emit(payload);
	}
}
