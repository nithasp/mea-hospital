import { AfterViewInit, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CURRENCY_SYMBOL, DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { formatChipset } from "@shared/functions/utility.functions";
import { PatientOrderLabForm, PatientOrderLabOrderForm } from "@shared/models/forms/patient-order-lab.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { CheckHistoryReasonRequiredWrapperComponent } from "../../check-history-reason-required-wrapper/check-history-reason-required-wrapper.component";

@Component({
	selector: "app-lab-orders",
	templateUrl: "./lab-orders.component.html",
	styleUrls: ["./lab-orders.component.scss"]
})
export class LabOrdersComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() labForm: FormGroup<PatientOrderLabOrderForm>;
	@Input({ required: true }) severityList: IChipSet[] = [];
	@Input({ required: true }) outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
	@Input() previousOrders: any = {};
	@Input() shouldCheckHistory: boolean = true;
	@Output() reOrderSelected = new EventEmitter<Array<FormGroup<PatientOrderLabOrderForm>>>();

	isEdit: boolean = false;

	@Input() mode: "add" | "edit" = "add";
	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() updateClicked = new EventEmitter<FormGroup<PatientOrderLabForm>>();

	public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	public columns: any[] = [];
	public checkHistoryFlag: number;
	public notifyFlagVisible: boolean = false;
	public checkedItemName: string;

	public patientOrderStatus = PatientOrderStatusEnum;

	public form: FormGroup = this.fb.group({ lab_item: this.fb.array([]) });
	public pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public investigationNameFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1,
		sort_as: "desc",
		sort_on: "updated_at",
		search_in: "item_id,item_name_english,search_keyword"
	};

	public totalItems: number = 0;

	public activeSeverityId = 1;

	public changeSeverity(selectedId: any, index: number) {
		this.rowsData.at(index).patchValue({ severity_id: selectedId });
		this.valueUpdated(index);
	}

	public getActiveSeverity(severityID: number): IChipSet {
		return this.severityList.find(row => row.id === severityID) ?? this.severityList[0];
	}

	public groupByLabClass(value: AutoCompleteOption<any>): any {
		const lab_class_name = value?.data.lab_class.lab_class_name || null;
		return lab_class_name;
	}

	public SelectLabClassGroupBy: string | ((value: any) => any) = this.groupByLabClass;

	constructor(
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private opdRequestStateService: OPDRequestStateService
	) {
		super();
	}

	ngOnInit(): void {
		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res) {
				this.currentPatientVisit = res;
			}
		});
		if (this.mode === "add" && this.rowsData.length === 0) this.addRow();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["previousOrders"]) {
			if (this.mode === "add" && this.rowsData.length === 0) this.addRow();
			this.patchPreviousOrders(this.previousOrders, this.rowsData.length - 1);
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	get rowsData(): FormArray<FormGroup<PatientOrderLabForm>> {
		return this.labForm.controls.items;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	private patchPreviousOrders(SelectedValue: any, index: number) {
		if (SelectedValue?.data?.lab_item_id) {
			delete SelectedValue?.data.order_id;
			this.rowsData.at(index).patchValue({ ...SelectedValue.data });
			this.rowsData.at(index).controls.order_item_status.reset();
		} else if (SelectedValue?.data?.id) {
			this.rowsData.at(index).patchValue({
				lab_item_id: SelectedValue.data.id
			});
			this.selectionChanged(SelectedValue, index);
		}
	}

	public selectionChanged(selectedValue: any, index: number) {
		if (selectedValue) {
			this.rowsData.at(index).patchValue({
				child_item: selectedValue.data?.lab_group_items_obj
					? selectedValue.data?.lab_group_items_obj?.map((item: any) => item.item_name_english)
					: [],
				instruction: selectedValue.data.item_name_english,
				instruction_local: selectedValue.data.item_name_local,
				turn_around_time: selectedValue.data.turnaround_time,
				lab_type: selectedValue.data.lab_type,
				lab_class_id: selectedValue.data.lab_class.id,
				order_alert: null,
				lab_specimen_id: selectedValue.data.specimen.id,
				turn_around_time_unit: selectedValue.data.time_unit,
				turn_around_time_unit_name: selectedValue.data.time_unit_obj?.name,
				price: selectedValue.data?.pricing?.opd_price ?? 0,
				lab_item_id_no: selectedValue.data.item_id,
				lab_item_name: selectedValue.data.item_name_english
			});

			if (!this.rowsData.at(index).controls.severity_id.value) {
				this.rowsData.at(index).patchValue({
					severity_id: Number(this.severityList[0].id)
				});
			}

			this.valueUpdated(index);
			if (this.currentPatientVisit?.patientIdUlid)
				this.patientOrderCheckHistory(index, selectedValue.id, selectedValue.value);
		} else {
			this.rowsData.at(index).reset();
		}
	}

	public investigationNameOptions = (filter: ICommonFiltersV2 | any) => {
		return this.patientOrderWrapperService.getInvestigationNameAutoComplete(filter);
	};

	public addRow() {
		this.form.markAllAsTouched();
		this.rowsData.push(this.fb.group(new PatientOrderLabForm()));
	}

	public deleteRow(index: number, orderItemId: number | null = null) {
		if (orderItemId) {
			const rowIndex = this.rowsData.controls.findIndex(row => row.controls.order_item_id.value === orderItemId);

			if (rowIndex > -1) {
				this.rowsData.removeAt(index);
			}
		} else {
			this.rowsData.removeAt(index);
		}
	}

	public deleteCatalog(catalogId: number | string) {
		this.rowsData.clear();
		this.deleteCatalogClicked.emit(catalogId);
	}

	public ordered_by = {
		columnLabel: this.translocoService.selectTranslate("ordered_by", {}, "opd"),
		valueFieldPath: ["created_by"],
		fieldId: "ordered_by",
		width: "8rem"
	};

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("investigation_name", {}, "opd"),
				valueFieldPath: ["investigation_name"],
				fieldId: "investigation_name",
				width: "20rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("child_item", {}, "opd"),
				valueFieldPath: ["child_item"],
				fieldId: "child_item"
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction"
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_no", {}, "opd"),
				valueFieldPath: ["order_item_id"],
				fieldId: "order_item_id"
			},
			{
				columnLabel: this.translocoService.selectTranslate("turnaround", {}, "opd"),
				valueFieldPath: ["turnaround"],
				fieldId: "turnaround"
			},
			// {
			// 	columnLabel: this.translocoService.selectTranslate("outlet", {}, "opd"),
			// 	valueFieldPath: ["outlet_id"],
			// 	fieldId: "outlet_id"
			// },
			{
				columnLabel: this.translocoService.selectTranslate("severity", {}, "opd"),
				valueFieldPath: ["severity"],
				fieldId: "severity"
			},
			{
				columnLabel: this.translocoService.selectTranslate("price_with_currency", { currency: CURRENCY_SYMBOL }, "opd"),
				valueFieldPath: ["price"],
				fieldId: "price"
			}
		];

		if (this.mode == "edit") {
			this.columns.splice(this.columns.length - 1, 0, this.ordered_by);
		}
	}

	private patientOrderCheckHistory(itemIndex: number, itemId: number, itemName: string) {
		if (!this.shouldCheckHistory) {
			return;
		}
		this.patientOrderWrapperService
			.checkPatientOrderHistoryLab(itemId, this.currentPatientVisit.patientIdUlid)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response?.notify) {
						this.checkedItemName = itemName;
						this.checkHistoryFlag = response.notify_type;

						this.rowsData.at(itemIndex).patchValue({
							order_alert: this.checkHistoryFlag
						});

						if (this.checkHistoryFlag == 1 || this.checkHistoryFlag == -1) this.notifyFlagVisible = true;
						else this.openOrderConfirmationDialog(itemIndex);
					}
				}
			});
	}

	public openOrderConfirmationDialog(itemIndex: number) {
		const dialogRef = this.matDialog
			.open(CheckHistoryReasonRequiredWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					title: "radiology_order_alert"
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(res => {
				if (res) {
					this.rowsData.at(itemIndex).patchValue({
						order_reason: res,
						order_alert: this.checkHistoryFlag
					});
				} else {
					this.rowsData.removeAt(itemIndex);
				}
			});
	}

	public formatChildItem(row: string[]) {
		return formatChipset(row ?? []);
	}

	public valueUpdated(index: number) {
		if (this.mode === "edit") {
			this.updateClicked.emit(this.rowsData.at(index));
		}
	}
}
