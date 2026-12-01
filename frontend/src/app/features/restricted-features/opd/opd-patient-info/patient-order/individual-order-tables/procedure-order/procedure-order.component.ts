import { EMPTY, finalize, merge, Subscription, switchMap } from "rxjs";

import {
	AfterViewInit,
	Component,
	EventEmitter,
	ChangeDetectorRef,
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
import { CURRENCY_SYMBOL, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { formatDate, getCurrentLocalDateTime } from "@shared/functions/date.functions";
import {
	DiagnosisForm,
	DiagnosisFormModel,
	PatientOrderProcedureForm,
	PatientOrderProcedureOrderForm
} from "@shared/models/forms/patient-order-procedure.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { ICorpServiceItem, IDiagnosisObj } from "@shared/models/interfaces/http/ICorpServiceItem";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { CheckHistoryReasonRequiredWrapperComponent } from "../../check-history-reason-required-wrapper/check-history-reason-required-wrapper.component";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { IndividualOrderTablesComponent } from "../individual-order-tables.component";
import { IPatientOrderDoctor } from "../../patient-order-doctor/patient-order";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { BillingStatusEnum } from "@shared/enums/billing-status.enum";
import { ITableColumn, ITableRowDisabler, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { PATIENT_ORDER_TOKEN } from "../shared/patient-order.token";
import { IPatientOrder } from "../shared/patient-order.interface";
import { GenericFormTableComponent } from "@ui/tables/generic-table/generic-form-table/generic-form-table.component";
import { MedicalOrderTypeEnum } from "@shared/enums/medical-order-type.enum";

@Component({
	selector: "app-procedure-order",
	templateUrl: "./procedure-order.component.html",
	styleUrls: ["./procedure-order.component.scss"],
	providers: [
		{
			provide: PATIENT_ORDER_TOKEN,
			useExisting: ProcedureOrderComponent
		}
	]
})
export class ProcedureOrderComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges, IPatientOrder {
	@Input() procedureForm: FormGroup<PatientOrderProcedureOrderForm>;
	@Input() mode: "add" | "edit" = "add";
	@Input({ required: true }) severityList: IChipSet[] = [];
	@Input() masterTypes: IPageableData<IMasterData>;
	@Input() staffTypes: IMasterData | undefined | null;
	@Input() previousOrders: any = {};
	@Input() shouldCheckHistory: boolean = true;
	@Input() componentFrom: string = "";
	@Input() medicalPackage: boolean = false;
	@Input() orderOrigin: string | any = "";
	@Input() orderTypeList: Array<AutoCompleteOption<any>> = [];
	@Input() orderTypeColor: Map<string, StatusEnum>;
	@Input() visitOrderType: "OPD" | "IPD";
	@Input() isFavoriteOrder: boolean = false;
	@Input() isMasterPackage: boolean = false;
	@Input() isRowSelectable: boolean = false;
	@Input() customColumns: ITableColumn<FormGroup<PatientOrderProcedureOrderForm>>[];
	@Input() isCustomPrice: boolean = false;
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};

	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() rowDeleted = new EventEmitter<number | string>();
	@Output() updateClicked = new EventEmitter<FormGroup<PatientOrderProcedureForm>>();
	@Output() totalProcedureSelfPayPrice = new EventEmitter<number>();
	@Output() rowSelectionChanged = new EventEmitter<any[]>();

	@ViewChild(IndividualOrderTablesComponent) private _individualOrderTablesComponent: IPatientOrderDoctor;
	@ViewChild(GenericFormTableComponent) private _genericFormTableComponent: GenericFormTableComponent;

	public currentPatientVisit: VisitViewModel;
	public columns: any[] = [];
	public isLoading: boolean = false;
	public currentDateTime = new Date();
	public currentTime = this.currentDateTime.getHours();
	public patientOrderStatus = PatientOrderStatusEnum;
	public checkHistoryFlag: number;
	public notifyFlagVisible: boolean = false;
	public checkedItemName: string;

	public procedureItemFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "item_id,item_name_english,search_keyword",
		is_active: 1,
		is_dental: 0
	};

	private companyDetails?: CompanyViewModel;
	public isInstructionPopoverOpen: boolean = false;
	public fetchingCheckAlerts: boolean[] = [];
	private currentRoute: string;
	public isViewOnly: boolean = false;
	public currentDate = getCurrentLocalDateTime();
	public orderTypeEnum = OrderTypeEnum;
	public shortcutEnum = ShortcutEnum;
	public procedureDisabler: ITableRowDisabler = {};
	public selectedItems: any[] = [];
  public currentLanguage: string;
	public langSubscription: Subscription;

  protected readonly MedicalOrderTypeEnum = MedicalOrderTypeEnum;

	constructor(
		private translocoService: TranslocoService,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private fb: FormBuilder,
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private matDialog: MatDialog,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private cdRef: ChangeDetectorRef,
		private activatedRoute: ActivatedRoute
	) {
		super();
		this.listenVisitChanges();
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
						for (const formControl of this.procedureForm.controls.items.controls) {
							formControl.controls.ipd_doctor_uuid.setValue(res);
						}
					});
				this._individualOrderTablesComponent
					.form()
					.onBehalfControl.valueChanges.pipe(this.pickUntil())
					.subscribe(res => {
						for (const formControl of this.procedureForm.controls.items.controls) {
							formControl.controls.ipd_is_on_behalf.setValue(res);
						}
					});
			}
		}, TABLE_LOAD_DELAY);
	}

	public groupByProcedure(value: AutoCompleteOption<any>): string | null {
		const modalityName = value?.data.is_procedure;
		return modalityName ? "Procedure" : "Services";
	}

	public calculateTotalSelfPayPrice(price: number, index: number) {
		this.rowsData.at(index).controls?.self_pay_price?.setValue(price);
		let totalSelfPayPrice = 0;
		this.rowsData.controls.forEach((group: FormGroup) => {
			const selfPayPrice = group.get("self_pay_price")?.value || 0;
			totalSelfPayPrice += +selfPayPrice;
		});

		this.totalProcedureSelfPayPrice.emit(totalSelfPayPrice);
	}

	public selectProcedureGroupBy: string | ((value: any) => any) = this.groupByProcedure;

	ngOnInit() {
    this.langSubscription = this.translocoService.langChanges$.subscribe(lang => {
			this.currentLanguage = lang;
		});

		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];

		if (this.mode === "add" && this.rowsData.length === 0) this.addRow();

		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				switchMap(response => {
					this.companyDetails = response;
					return EMPTY;
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {},
				error: err => {}
			});
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["previousOrders"]) {
			if (this.mode === "add" && this.rowsData.length === 0) this.addRow();
			this.patchPreviousOrders(this.previousOrders, this.rowsData.length - 1);
			this.previousOrders = {};
		}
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

	private patchPreviousOrders(selectedValue: any, index: number) {
		if (selectedValue?.data?.procedure_id) {
			this.rowsData.at(index).patchValue({ ...selectedValue.data });
			this.rowsData.at(index).controls.order_item_status.reset();
		} else if (selectedValue?.data?.id) {
			if (this.rowsData.at(index).controls.is_reload.value) {
				this.rowsData.at(index).patchValue({
					is_reload: false
				});
				this.cdRef.detectChanges();
			}
			this.rowsData.at(index).patchValue({
				procedure_id: selectedValue.data.id,
				is_reload: true
			});

			selectedValue.id = selectedValue.data.id;
			selectedValue.value = selectedValue.data.item_name_english;

			this.selectionChanged(selectedValue, index);
		}
	}

	get rowsData(): FormArray<FormGroup<PatientOrderProcedureForm>> {
		return this.procedureForm.controls.items;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public selectionChanged(
		event: AutoCompleteOption<ICorpServiceItem> | AutoCompleteOption<ICorpServiceItem>[],
		index: number
	) {
		const selectedValue = event as AutoCompleteOption<ICorpServiceItem>;

		if (selectedValue) {
			this.rowsData.at(index).patchValue({
				item_name_english: selectedValue.data.item_name_english,
				procedure_item_id: selectedValue.data.item_id,
				instruction: selectedValue.data.instruction_english,
				instruction_local: selectedValue.data.instruction_local,
				unit_id: selectedValue.data?.unit_english,
				unit_name: selectedValue.data.unit_english_obj?.unit_english,
				is_procedure: selectedValue.data?.is_procedure,
				is_dental: selectedValue.data?.is_dental,
				price: selectedValue.data.pricing?.opd_price ?? 0,
				procedure_item_price: selectedValue.data.pricing?.opd_price ?? 0,
				start_date: formatDate(getCurrentLocalDateTime(), "DD-MM-YYYY"),
        unit: selectedValue.data.unit_english
			});
			if (!selectedValue.data?.is_procedure) {
				this.rowsData.at(index).patchValue({
					unit_id: null,
					unit_name: null,
					staff_name: null,
					staff_uuid: null,
					start_time: "00:00",
					duration: "00:00",
					item_status: null
				});
			}
			if (!this.rowsData.at(index).controls.severity_id.value) {
				this.rowsData.at(index).patchValue({
					severity_id: Number(this.severityList[0].id)
				});
			}
			this.rowsData.at(index).controls.diagnosis_obj.clear();
			if (selectedValue?.data?.diagnosis_obj) {
				const diagnosisData = selectedValue?.data?.diagnosis_obj;
				const diagnosisArray = this.rowsData.at(index).controls.diagnosis_obj as FormArray;

				diagnosisData.forEach((diagnosisObj: IDiagnosisObj) => {
					const newForm = this.fb.group<DiagnosisForm>(new DiagnosisForm());
					newForm.patchValue(DiagnosisFormModel.mapFromViewModel(diagnosisObj));
					diagnosisArray.push(newForm);
				});

				//console.log("inside",this.rowsData.at(index).controls.diagnosis_obj?.value);
			}
			console.log(this.rowsData.at(index).controls.diagnosis_obj?.value);

			this.valueUpdated(index);

			this.patientOrderCheckHistory(index, selectedValue.id, selectedValue.value as string);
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

	public calculatePrice(index: number) {
		const qty = this.rowsData.at(index).controls.item_quantity.value ?? 0;
		const itemPrice = this.rowsData.at(index).controls.procedure_item_price.value ?? 0;

		this.rowsData.at(index).controls.price.setValue(qty * itemPrice);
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
				columnLabel: this.translocoService.selectTranslate("procedures_services", {}, "opd"),
				valueFieldPath: ["procedure_id"],
				fieldId: "procedure_id",
				width: "15rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("perform_by", {}, "opd"),
				valueFieldPath: ["assigned_id"],
				fieldId: "assigned_id",
				width: "10rem",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction",
				width: "30rem",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty_unit", {}, "opd"),
				valueFieldPath: ["unit_id"],
				fieldId: "unit_id",
				width: "7rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("severity", {}, "opd"),
				valueFieldPath: ["severity"],
				fieldId: "severity",
				width: "8rem",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_price", { currency: CURRENCY_SYMBOL }, "opd"),
				valueFieldPath: ["unit_price"],
				fieldId: "unit_price",
				width: "10rem",
				hide: !this.isMasterPackage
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
		// 	this.columns.splice(this.columns.length - 1, 0, this.ordered_by);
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
			this.columns.splice(6, 0, {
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

	public procedureItemApi = (filters: ICommonFiltersV2 | any) => {
		const updatedFilters = {
			...this.procedureItemFilter
		};

		updatedFilters.page_no = filters.page_no;
		updatedFilters.selected_id = filters.selected_id;
		updatedFilters.search_text = filters.search_text;

		return this.patientOrderWrapperService.getAuoCompleteProcedure(filters);
	};

	public addRow() {
		this.rowsData.markAllAsTouched();

		this.rowsData.push(this.fb.group(new PatientOrderProcedureForm()));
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
				this.fetchingCheckAlerts.splice(index, 1);
			}
		} else {
      //const rowsData = this.rowsData.at(index).controls;
      //console.log("service",rowsData);
      if (this.isMasterPackage) {
				const rowsData = this.rowsData.at(index).controls;
				this.patientOrderWrapperService
					.deleteMasterMedicalPacakge(rowsData?.id?.value as number, "Service")
					.pipe(this.pickUntil())
					.subscribe(response => {
						this.translocoService.translate("item_deleted_successfully", {}, "opd");
					});
			}
			this.rowsData.removeAt(index);
			this.fetchingCheckAlerts.splice(index, 1);
		}
		this.rowDeleted.emit("deleted");
	}

	public deleteCatalog(catalogId: number | string) {
		this.rowsData.clear();
		this.deleteCatalogClicked.emit(catalogId);
	}

	public changeSeverity(selectedId: any, index: number) {
		this.rowsData.at(index).patchValue({ severity_id: selectedId });
		if (this.mode === "edit") {
			this.valueUpdated(index);
		}
	}

	public getActiveSeverity(severityID: number): IChipSet {
		return this.severityList.find(row => row.id === severityID) ?? this.severityList[0];
	}

	getNurses = (pageConfig: ICommonFilters, search: string) => {
		if (search.length) {
			pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		} else {
			pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: "" };
		}

		if (!pageConfig.q.filters) {
			pageConfig.q.filters = {};
		}
		pageConfig.q.filters.status = true;
		pageConfig.q.filters.medicalPartyType = this.staffTypes?.idInt as number;
		pageConfig.q.filters.orgStaffType = this.masterTypes.items?.find(
			(item: any) => item.label === OrganizationStaffTypeEnum.MEDICAL
		)?.idInt as number;

		if (pageConfig.q?.selectedIdOnTop && typeof pageConfig.q?.selectedIdOnTop === "string") {
			pageConfig.q.selectedIdOnTop = [pageConfig.q.selectedIdOnTop];
		}

		return this.staffWrapperService.getAllStaffAutoComplete(this.companyDetails?.idUlid as string, pageConfig);
	};

	onSelectNurse(selectedValue: any, index: number) {
		if (selectedValue.data) {
			this.rowsData.at(index).patchValue({
				staff_uuid: selectedValue.data.idUlid,
				staff_name: selectedValue.data.fullName
			});
			this.valueUpdated(index);
		}
	}

	private patientOrderCheckHistory(itemIndex: number, itemId: number, itemName: string) {
		if (this.isMasterPackage) {
			return;
		}
		if (!this.shouldCheckHistory) {
			return;
		}

		this.fetchingCheckAlerts[itemIndex] = true;
		this.patientOrderWrapperService
			.checkPatientOrderHistory(itemId, this.currentPatientVisit.patientIdUlid, "service")
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.fetchingCheckAlerts[itemIndex] = false))
			)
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
					} else {
						if (this.formValues.find((row, index) => row.procedure_id === itemId && index != itemIndex)) {
							this.checkedItemName = itemName;
							this.checkHistoryFlag = 1;

							this.rowsData.at(itemIndex).patchValue({
								order_alert: 1
							});

							this.notifyFlagVisible = true;
						}
					}
				}
			});
	}

	public openOrderConfirmationDialog(itemIndex: number) {
		this.matDialog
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

	// public isEditable(rowIndex: number): boolean {
	// 	if (this.isViewOnly) return false;

	// 	const rowValue = this.rowsData.at(rowIndex)!.getRawValue();

	// 	const status =
	// 		rowValue?.order_item_id && !rowValue.order_item_status
	// 			? this.patientOrderStatus.PENDING
	// 			: rowValue.order_item_status;

	// 	if (rowValue?.is_dental) return false;

	// 	if (rowValue?.order_item_id) {
	// 		return !!rowValue.is_dental || status === this.patientOrderStatus.PENDING;
	// 	} else if (!status || status === this.patientOrderStatus.PENDING) {
	// 		return true;
	// 	} else {
	// 		return !!rowValue.is_dental;
	// 	}
	// }
	// Comment Chnage for Fixing undefined error.

	public isEditable(rowIndex: number): boolean {
		if (this.isMasterPackage) {
			return true;
		}
		if (this.isViewOnly) return false;
		if (this.mode == "add") {
			return true;
		}
		const row = this.rowsData.at(rowIndex);
		if (!row) return false; // Check if the row is undefined
		const rowValue = row.getRawValue();

		if (
			((rowValue.billing_status && rowValue.billing_status !== BillingStatusEnum.PENDING) ||
				(rowValue.order_item_status && rowValue.order_item_status !== PatientOrderStatusEnum.PENDING)) &&
			this.mode === "edit"
		)
			return false;

		if (rowValue.is_dental) return false;

		const status =
			rowValue.order_item_id && !rowValue.order_item_status
				? this.patientOrderStatus.PENDING
				: rowValue.order_item_status;

		if (rowValue.order_item_id) {
			return !rowValue.is_dental && status === this.patientOrderStatus.PENDING;
		} else {
			return !status || status === this.patientOrderStatus.PENDING;
		}
	}

	public changeOrderType(selectedId: any, index: number) {
		let orderType = this.orderTypeList.find(row => row.id === selectedId);
		this.rowsData.at(index).patchValue({ ipd_order_type: orderType });
		this.valueUpdated(index);
	}

	getOrderTypeValue(data: any) {
		return this.orderTypeList.find(row => row.id === data?.value?.id)?.value as string;
	}

	// public getActiveOrderType(typeId: number): IChipSet {
	// 	return this.orderTypeList.find(row => row.id === typeId) ?? this.orderTypeList[0];
	// }
	setDisableRow() {
		this.procedureDisabler = {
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
		for (const form of this.procedureForm.controls.items.controls) {
			this._genericFormTableComponent.rowSelection.select(form);
		}
		this.onRowSelectionChanged(this._genericFormTableComponent.rowSelection.selected);
	}

	deselectAll(): void {
		this._genericFormTableComponent.rowSelection.clear();
		this.onRowSelectionChanged(this._genericFormTableComponent.rowSelection.selected);
	}
}
