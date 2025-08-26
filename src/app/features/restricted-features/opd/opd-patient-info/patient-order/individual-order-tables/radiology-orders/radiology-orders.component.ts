import { merge } from "rxjs";

import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CURRENCY_SYMBOL, DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { BillingStatusEnum } from "@shared/enums/billing-status.enum";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { getCurrentLocalDateTime } from "@shared/functions";
import {
	PatientOrderRadiologyForm,
	PatientOrderRadiologyOrderForm
} from "@shared/models/forms/patient-order-radiology.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ICorpRadiologyItem } from "@shared/models/interfaces/http/ICorpRadiologyItem";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn, ITableRowDisabler, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { CheckHistoryReasonRequiredWrapperComponent } from "../../check-history-reason-required-wrapper/check-history-reason-required-wrapper.component";
import { IPatientOrderDoctor } from "../../patient-order-doctor/patient-order";
import { IndividualOrderTablesComponent } from "../individual-order-tables.component";
import { PATIENT_ORDER_TOKEN } from "../shared/patient-order.token";
import { IPatientOrder } from "../shared/patient-order.interface";
import { GenericFormTableComponent } from "@ui/tables/generic-table/generic-form-table/generic-form-table.component";
import { MedicalOrderTypeEnum } from "@shared/enums/medical-order-type.enum";

@Component({
	selector: "app-radiology-orders",
	templateUrl: "./radiology-orders.component.html",
	styleUrls: ["./radiology-orders.component.scss"],
	providers: [
		{
			provide: PATIENT_ORDER_TOKEN,
			useExisting: RadiologyOrdersComponent
		}
	]
})
export class RadiologyOrdersComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges, IPatientOrder {
	@Input() radiologyForm: FormGroup<PatientOrderRadiologyOrderForm>;
	@Input({ required: true }) severityList: IChipSet[] = [];
	@Input() mode: "add" | "edit" = "add";
	@Input() previousOrders: any = {};
	@Input() shouldCheckHistory: boolean = true;
	@Input() componentFrom: string = "";
	@Input() orderTypeList: Array<AutoCompleteOption<any>> = [];
	@Input() orderTypeColor: Map<string, StatusEnum>;
	@Input() orderOrigin: string | any = "";
	@Input() visitOrderType: "OPD" | "IPD";
	@Input() isFavoriteOrder: boolean = false;
	@Input() isMasterPackage: boolean = false;
	@Input() isRowSelectable: boolean = false;
	@Input() medicalPackage: boolean = false;
	@Input() customColumns: ITableColumn<FormGroup<PatientOrderRadiologyOrderForm>>[];
	@Input() isCustomPrice: boolean = false;
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};

	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() rowDeleted = new EventEmitter<number | string>();
	@Output() updateClicked = new EventEmitter<FormGroup<PatientOrderRadiologyForm>>();
	@Output() totalRadiologySelfPayPrice = new EventEmitter<number>();
	@Output() rowSelectionChanged = new EventEmitter<any[]>();

	@ViewChild(IndividualOrderTablesComponent) private _individualOrderTablesComponent: IPatientOrderDoctor;
	@ViewChild(GenericFormTableComponent) private _genericFormTableComponent: GenericFormTableComponent;

	public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	public columns: any[] = [];

	public checkHistoryFlag: number;
	public notifyFlagVisible: boolean = false;
	public checkedItemName: string;

	public patientOrderStatus = PatientOrderStatusEnum;

	public pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public radiologyItemFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "item_id,item_name_english,search_keyword,modality_id",
		is_active: 1
	};

	public totalItems: number = 0;
	private currentRoute: string;
	public isViewOnly: boolean = false;
	public currentDate = getCurrentLocalDateTime();
	public orderTypeEnum = OrderTypeEnum;
	public shortcutEnum = ShortcutEnum;
	radiologyDisabler: ITableRowDisabler = {};
	public selectedItems: any[] = [];

  protected readonly MedicalOrderTypeEnum = MedicalOrderTypeEnum;

	constructor(
		private patientOrderWrapperService: PatientOrderWrapperService,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private cdRef: ChangeDetectorRef,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private activatedRoute: ActivatedRoute
	) {
		super();
		this.listenVisitChanges();
	}

	ngOnInit(): void {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];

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
			this.setDisableRow();
			if (this._individualOrderTablesComponent?.form()) {
				this._individualOrderTablesComponent
					.form()
					.doctorControl.valueChanges.pipe(this.pickUntil())
					.subscribe(res => {
						for (const formControl of this.radiologyForm.controls.items.controls) {
							formControl.controls.ipd_doctor_uuid.setValue(res);
						}
					});
				this._individualOrderTablesComponent
					.form()
					.onBehalfControl.valueChanges.pipe(this.pickUntil())
					.subscribe(res => {
						for (const formControl of this.radiologyForm.controls.items.controls) {
							formControl.controls.ipd_is_on_behalf.setValue(res);
						}
					});
			}
		}, TABLE_LOAD_DELAY);
	}

	private listenVisitChanges() {
		this.currentRoute = this.router.routerState.snapshot.url;

		merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
			.pipe(this.pickUntil())
			.subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
				}
				if (res?.isBillPaid) this.isViewOnly = true;
			});
	}

	private patchPreviousOrders(SelectedValue: any, index: number) {
		if (SelectedValue?.data?.radiology_id) {
			this.rowsData.at(index).patchValue({ ...SelectedValue.data });
			this.rowsData.at(index).controls.order_item_status.reset();
		} else if (SelectedValue?.data?.id) {
			if (this.rowsData.at(index).controls.is_reload.value) {
				this.rowsData.at(index).patchValue({
					is_reload: false
				});
				this.cdRef.detectChanges();
			}
			this.rowsData.at(index).patchValue({
				radiology_id: SelectedValue.data.id,
				is_reload: true
			});

			this.selectionChanged(SelectedValue, index);
		}
	}

	get rowsData(): FormArray<FormGroup<PatientOrderRadiologyForm>> {
		return this.radiologyForm.controls.items;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public selectionChanged(
		event: AutoCompleteOption<ICorpRadiologyItem> | AutoCompleteOption<ICorpRadiologyItem>[],
		index: number
	) {
		const selectedData = event as AutoCompleteOption<ICorpRadiologyItem>;
		let unitPrice = 0;
		if (this.isMasterPackage) {
			unitPrice = selectedData.data?.pricing?.opd_price ?? 0;
			this.rowsData.at(index).patchValue({ radiology_item_unit_price: unitPrice });
		}
		if (selectedData) {
			this.rowsData.at(index).patchValue({
				modality_id: selectedData.data.modality_id,
				modality_name: selectedData.data.modality_obj?.modality_name,
				instruction: selectedData.data.instruction_english,
				instruction_local: selectedData.data.instruction_local,
				price: selectedData?.data?.pricing?.opd_price ?? 0,
				order_alert: null,
				radiology_item_name: selectedData.data.item_name_english,
				radiology_item_id: selectedData.data.item_id,
        unit: selectedData.data.unit_english
			});

			if (!this.rowsData.at(index).controls.severity_id.value) {
				this.rowsData.at(index).patchValue({
					severity_id: Number(this.severityList[0].id)
				});
			}
			this.valueUpdated(index);
			this.patientOrderCheckHistory(index, selectedData.id, selectedData.value as string);
		} else {
			let orderType = this.rowsData.at(index).controls.ipd_order_type.value;
			this.rowsData.at(index).reset();
			this.rowsData.at(index).controls.ipd_order_type.setValue(orderType);
		}
	}

	public valueUpdated(index: number) {
		if (this.mode === "edit") {
			this.updateClicked.emit(this.rowsData.at(index));
		}
	}

	public radiologyItemApi = (filters: ICommonFiltersV2 | any) => {
		return this.patientOrderWrapperService.getAuoCompleteRadiology(filters);
	};

	public changeSeverity(selectedId: any, index: number) {
		this.rowsData.at(index).patchValue({ severity_id: selectedId });

		this.valueUpdated(index);
	}

	public getActiveSeverity(severityID: number): IChipSet {
		return this.severityList.find(row => row.id === severityID) ?? this.severityList[0];
	}

	public groupByModality(value: AutoCompleteOption<any>): string | null {
		const modalityName = value?.data.modality_obj?.modality_name || null;
		return modalityName;
	}

	public SelectModalityGroupBy: string | ((value: any) => any) = this.groupByModality;

	public addRow() {
		this.rowsData.markAllAsTouched();
		this.rowsData.push(this.fb.group(new PatientOrderRadiologyForm()));
		if (this.componentFrom === PatientOrderTpeEnum.PATIENT_ORDER) {
			this.rowsData.at(-1).controls.ipd_start_date.removeValidators(Validators.required);
			this.rowsData.at(-1).controls.ipd_start_date.setErrors(null);
			this.rowsData.at(-1).controls.ipd_start_time.removeValidators(Validators.required);
			this.rowsData.at(-1).controls.ipd_start_time.setErrors(null);
			this.rowsData.at(-1).updateValueAndValidity();
		}
		this.rowsData.at(-1).controls.ipd_order_type.setValue(this.orderTypeList.at(0));
		this.rowsData.at(-1).controls.ipd_is_on_behalf.setValue(this.rowsData.at(-2)?.value.ipd_is_on_behalf ?? null);
		this.rowsData.at(-1).controls.ipd_doctor_uuid.setValue(this.rowsData.at(-2)?.value.ipd_doctor_uuid ?? null);
	}

	public deleteRow(index: number, orderItemId: number | null = null) {
		if (orderItemId) {
			const rowIndex = this.rowsData.controls.findIndex(row => row.controls.order_item_id.value === orderItemId);

			if (rowIndex > -1) {
				this.rowsData.removeAt(index);
			}
		} else {
			if (this.isMasterPackage) {
				const rowsData = this.rowsData.at(index).controls;
				this.patientOrderWrapperService
					.deleteMasterMedicalPacakge(rowsData?.radiology_id.value as number, "Radiology")
					.pipe(this.pickUntil())
					.subscribe(response => {
						this.translocoService.translate("item_deleted_successfully", {}, "opd");
					});
			}
			this.rowsData.removeAt(index);
		}
		this.rowDeleted.emit("deleted");
	}

	public deleteCatalog(catalogId: number | string) {
		this.rowsData.clear();
		this.deleteCatalogClicked.emit(catalogId);
	}

	public onQuantityValueChanged(index: number) {
		this.calculateTotalPrice(index);
	}

	public calculateTotalPrice(index: number) {
		const rowsData = this.rowsData.at(index).controls;
		this.updateClicked.emit(this.rowsData.at(index));
	}
	public calculateTotalSelfPayPrice(price: number, index: number) {
		this.rowsData?.at(index)?.controls?.self_pay_price?.setValue(price);
		let totalSelfPayPrice = 0;
		this.rowsData.controls.forEach((group: FormGroup) => {
			const selfPayPrice = group.get("self_pay_price")?.value || 0;
			totalSelfPayPrice += +selfPayPrice;
		});

		this.totalRadiologySelfPayPrice.emit(totalSelfPayPrice);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("investigation_name", {}, "opd"),
				valueFieldPath: ["radiology_id"],
				fieldId: "radiology_id",
				width: this.isMasterPackage ? "20rem" : "18rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("modality", {}, "opd"),
				valueFieldPath: ["modality_name"],
				fieldId: "modality_name",
				width: "7rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction",
				width: "7rem",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_no", {}, "opd"),
				valueFieldPath: ["order_id"],
				fieldId: "order_id",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("severity", {}, "opd"),
				valueFieldPath: ["severity_id"],
				fieldId: "severity_id",
				width: "8rem",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("quantity_du", {}, "opd"),
				valueFieldPath: ["quantity"],
				fieldId: "quantity",
				width: "8rem",
				hide: !this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_price", { currency: CURRENCY_SYMBOL }, "opd"),
				valueFieldPath: ["unit_price"],
				fieldId: "unit_price",
				hide: !this.isMasterPackage,
				width: "10rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("price_with_currency", { currency: CURRENCY_SYMBOL }, "opd"),
				valueFieldPath: ["price"],
				fieldId: "price",
				width: "10rem"
			}
		];

		if (this.isFavoriteOrder) {
			this.columns = this.columns.filter(column => column.fieldId !== "price");
		}

		// if (this.mode == "edit") {
		// 	this.columns.splice(this.columns.length - 1, 0, {
		// 		columnLabel: this.translocoService.selectTranslate("ordered_by", {}, "opd"),
		// 		valueFieldPath: ["created_by"],
		// 		fieldId: "ordered_by",
		// 		width: "8rem"
		// 	});
		// }

		if (this.componentFrom === PatientOrderTpeEnum.ORDER_SHEET) {
			this.columns.splice(4, 0, {
				columnLabel: this.translocoService.selectTranslate("order_type", {}, "opd"),
				valueFieldPath: ["order_type"],
				fieldId: "order_type",
				width: "8rem"
			});
			this.columns.splice(5, 0, {
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "opd"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "5rem",
				minWidth: "5rem"
			});
			this.columns.splice(7, 0, {
				columnLabel: this.translocoService.selectTranslate("note", {}, "opd"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "8rem"
			});
		}

		if (this.customColumns) {
			this.columns = this.customColumns;
		}
	}

	private patientOrderCheckHistory(itemIndex: number, itemId: number, itemName: string) {
		if (!this.shouldCheckHistory) {
			return;
		}
    if (this.isMasterPackage) {
			return;
		}
		this.patientOrderWrapperService
			.checkPatientOrderHistory(itemId, this.currentPatientVisit.patientIdUlid)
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

	public isEditMode(row: FormGroup<PatientOrderRadiologyForm>) {
		if (this.isMasterPackage) {
			return true;
		}
		return (
			!this.isViewOnly &&
			(this.mode === "add" ||
				row.controls.order_item_status.value === this.patientOrderStatus.PENDING ||
				!row.controls.order_item_status.value) &&
			(row.controls.billing_status.value === BillingStatusEnum.PENDING || !row.controls.billing_status.value)
		);
	}

	public changeOrderType(selectedId: any, index: number) {
		let orderType = this.orderTypeList.find(row => row.id === selectedId);
		this.rowsData.at(index).patchValue({ ipd_order_type: orderType });
		this.valueUpdated(index);
	}

	getOrderTypeValue(data: any) {
		return this.orderTypeList.find(row => row.id === data?.value?.id)?.value as string;
	}

	setDisableRow() {
		this.radiologyDisabler = {
			disabled: (rowData: any) => {
				return rowData?.controls?.order_item_status?.value === this.patientOrderStatus.CANCELLED;
			}
		};
	}

	onRowSelectionChanged(data: any[]): void {
		this.selectedItems = data;
		this.rowSelectionChanged.emit(this.selectedItems);
	}

	selectAll(): void {
		for (const form of this.radiologyForm.controls.items.controls) {
			this._genericFormTableComponent.rowSelection.select(form);
		}
		this.onRowSelectionChanged(this._genericFormTableComponent.rowSelection.selected);
	}

	deselectAll(): void {
		this._genericFormTableComponent.rowSelection.clear();
		this.onRowSelectionChanged(this._genericFormTableComponent.rowSelection.selected);
	}
}
