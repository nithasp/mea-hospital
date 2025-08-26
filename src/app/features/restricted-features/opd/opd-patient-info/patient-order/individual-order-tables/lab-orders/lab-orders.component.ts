import { merge, Subscription } from "rxjs";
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
import { formatChipset } from "@shared/functions/utility.functions";
import { PatientOrderLabForm, PatientOrderLabOrderForm } from "@shared/models/forms/patient-order-lab.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { LabXRayWrapperService } from "@shared/services/local-services/wrapper/lab-x-ray-wrapper.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn, ITableRowDisabler, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { CheckHistoryReasonRequiredWrapperComponent } from "../../check-history-reason-required-wrapper/check-history-reason-required-wrapper.component";
import { IPatientOrderDoctor } from "../../patient-order-doctor/patient-order";
import { IndividualOrderTablesComponent } from "../individual-order-tables.component";
import { CorpManagementWrapperService } from "@shared/services/local-services/wrapper/corp-management-wrapper.service";
import { PATIENT_ORDER_TOKEN } from "../shared/patient-order.token";
import { IPatientOrder } from "../shared/patient-order.interface";
import { GenericFormTableComponent } from "@ui/tables/generic-table/generic-form-table/generic-form-table.component";
import { MedicalOrderTypeEnum } from "@shared/enums/medical-order-type.enum";

@Component({
	selector: "app-lab-orders",
	templateUrl: "./lab-orders.component.html",
	styleUrls: ["./lab-orders.component.scss"],
	providers: [
		{
			provide: PATIENT_ORDER_TOKEN,
			useExisting: LabOrdersComponent
		}
	]
})
export class LabOrdersComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges, IPatientOrder {
	@Input() labForm: FormGroup<PatientOrderLabOrderForm>;
	@Input({ required: true }) severityList: IChipSet[] = [];
	@Input({ required: true }) outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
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
	@Input() customColumns: ITableColumn<FormGroup<PatientOrderLabOrderForm>>[];
	@Input() isCustomPrice: boolean = false;
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};

	@Output() reOrderSelected = new EventEmitter<Array<FormGroup<PatientOrderLabOrderForm>>>();
	@Output() totalLabSelfPayPrice = new EventEmitter<number>();
	@ViewChild(IndividualOrderTablesComponent) private _individualOrderTablesComponent: IPatientOrderDoctor;
	@ViewChild(GenericFormTableComponent) private _genericFormTableComponent: GenericFormTableComponent;

	isEdit: boolean = false;

	@Input() mode: "add" | "edit" = "add";
	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() rowDeleted = new EventEmitter<number | string>();
	@Output() updateClicked = new EventEmitter<FormGroup<PatientOrderLabForm>>();
	@Output() rowSelectionChanged = new EventEmitter<any[]>();

	public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	public columns: any[] = [];
	public checkHistoryFlag: number;
	public notifyFlagVisible: boolean = false;
	public checkedItemName: string;
	public currentRoute: string;
	public labDisabler: ITableRowDisabler = {};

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
	currentLanguage: string;
	langSubscription: Subscription;

	public groupUnitTotalPrice: number = 0;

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
	public isViewOnly: boolean = false;
	public currentDate = getCurrentLocalDateTime();
	public orderTypeEnum = OrderTypeEnum;
	public shortcutEnum = ShortcutEnum;
	public examinationIds: number[];
	public itemIds: number[];
	public selectedItems: any[] = [];

  protected readonly MedicalOrderTypeEnum = MedicalOrderTypeEnum;

	constructor(
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private cdRef: ChangeDetectorRef,
		private activatedRoute: ActivatedRoute,
		protected labXRayService: LabXRayWrapperService,
		protected labService: LabAllHttpService,
		private corporateManagementWrapperService: CorpManagementWrapperService
	) {
		super();
		this.listenVisitChanges();
	}

	ngOnInit(): void {
		this.langSubscription = this.translocoService.langChanges$.subscribe(lang => {
			this.currentLanguage = lang;
		});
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
						for (const formControl of this.labForm.controls.items.controls) {
							formControl.controls.ipd_doctor_uuid.setValue(res);
						}
					});
				this._individualOrderTablesComponent
					.form()
					.onBehalfControl.valueChanges.pipe(this.pickUntil())
					.subscribe(res => {
						for (const formControl of this.labForm.controls.items.controls) {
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
			if (this.rowsData.at(index).controls.is_reload.value) {
				this.rowsData.at(index).patchValue({
					is_reload: false
				});
				this.cdRef.detectChanges();
			}
			this.rowsData.at(index).patchValue({
				lab_item_id: SelectedValue.data.id,
				is_reload: true
			});
			this.selectionChanged(SelectedValue, index);
		}
	}

	public selectionChanged(selectedValue: any, index: number) {
		if (selectedValue) {
			if (this.isMasterPackage) {
				if (!selectedValue.data?.lab_group_items_obj) {
					this.groupUnitTotalPrice = 0;
					this.getLabPricing(index, selectedValue.data?.id, "lab_item/pricing");
				} else {
					selectedValue.data?.lab_group_items_obj.forEach((item: any) => {
						this.corporateManagementWrapperService
							.getPricingById(item?.id, "lab_item/pricing")
							.pipe(this.pickFirstOrUntil())
							.subscribe({
								next: res => {
									let unitPrice = 0;
									unitPrice = res?.opd_price ?? 0;
									this.setTotalGroupUnitPrice(index, unitPrice);
								},
								error: err => {}
							});
					});
				}
			}
			this.rowsData.at(index).patchValue({
				child_item: selectedValue.data?.lab_group_items_obj
					? selectedValue.data?.lab_group_items_obj?.map((item: any) => item.item_name_english)
					: [],
				instruction: selectedValue.data.instruction_english ?? "",
				instruction_local: selectedValue.data.instruction_local,
				turn_around_time: selectedValue.data.turnaround_time,
				lab_type: selectedValue.data.lab_type,
				lab_class_id: selectedValue.data.lab_class.id,
				order_alert: null,
				lab_specimen_id: selectedValue.data.specimen.id,
				turn_around_time_unit: selectedValue.data.time_unit,
				turn_around_time_unit_name: selectedValue.data.time_unit_obj?.name,
				price: selectedValue.data?.pricing?.opd_price ?? 0,
				lab_item_id_no: selectedValue.data.item_id,
				lab_item_name: selectedValue.data.item_name_english,
        unit: selectedValue.data.unit_english
			});

			if (!this.rowsData.at(index).controls.severity_id.value) {
				this.rowsData.at(index).patchValue({
					severity_id: Number(this.severityList[0].id)
				});
			}

			this.valueUpdated(index);
			if (!this.isMasterPackage) {
				if (this.currentPatientVisit.patientIdUlid) {
					this.patientOrderCheckHistory(index, selectedValue.id, selectedValue.value);
				}
			}
		} else {
			let orderType = this.rowsData.at(index).controls.ipd_order_type.value;
			this.rowsData.at(index).reset();
			this.rowsData.at(index).controls.ipd_order_type.setValue(orderType);
		}
	}

	public investigationNameOptions = (filter: ICommonFiltersV2 | any) => {
		return this.patientOrderWrapperService.getInvestigationNameAutoComplete(filter);
	};

	public addRow() {
		this.form.markAllAsTouched();

		this.rowsData.push(this.fb.group(new PatientOrderLabForm()));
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
            .deleteMasterMedicalPacakge(rowsData?.id?.value as number, "Lab")
            .pipe(this.pickUntil())
            .subscribe(response => {
              this.translocoService.translate("item_deleted_successfully", {}, "opd");
            });
          }
          this.rowsData.removeAt(index);
		this.rowDeleted.emit("deleted");
	}
  }
  
	public calculateTotalSelfPayPrice(price: number, index: number) {
		this.rowsData.at(index).controls.self_pay_price.setValue(price);
		let totalSelfPayPrice = 0;
		this.rowsData.controls.forEach((group: FormGroup) => {
			const selfPayPrice = group.get("self_pay_price")?.value || 0;
			totalSelfPayPrice += +selfPayPrice;
		});

		this.totalLabSelfPayPrice.emit(totalSelfPayPrice);
	}

	public deleteCatalog(catalogId: number | string) {
		this.rowsData.clear();
		this.deleteCatalogClicked.emit(catalogId);
	}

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
				fieldId: "child_item",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_no", {}, "opd"),
				valueFieldPath: ["order_item_id"],
				fieldId: "order_item_id",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("turnaround", {}, "opd"),
				valueFieldPath: ["turnaround"],
				fieldId: "turnaround",
				hide: this.isMasterPackage
			}, // hide UAT req. {
			// 	columnLabel: this.translocoService.selectTranslate("outlet", {}, "opd"),
			// 	valueFieldPath: ["outlet_id"],
			// 	fieldId: "outlet_id"
			// },
			{
				columnLabel: this.translocoService.selectTranslate("priority", {}, "opd"),
				valueFieldPath: ["severity"],
				fieldId: "severity",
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
			this.columns.splice(8, 0, {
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

	public isEditMode(row: FormGroup<PatientOrderLabForm>) {
		if (this.medicalPackage) {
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

	//
	// getLabRequestByOrderNo() {
	// 	const orderIds: number[] = this.rowsData.value.map(order => order.order_id).filter(id => id != null) as number[];
	// 	return this.labXRayService.getLabRequestByorderNo(orderIds).pipe(
	// 		map(response => {
	// 			const examinationIds = response.data
	// 				.map((examIds: { examinationId: any }) => examIds.examinationId)
	// 				.filter((examinationId: null) => examinationId != null) as number[];
	// 			const itemIds = response.data.map((ids: { id: any }) => ids.id).filter((ids: null) => ids != null) as number[];
	//
	// 			return { examinationIds, itemIds };
	// 		})
	// 	);
	// }
	//
	// getOrderId() {
	// 	return this.getLabRequestByOrderNo().subscribe({
	// 		next: ({ examinationIds, itemIds }) => {
	// 			this.openPdfPreview(examinationIds, itemIds);
	// 		},
	// 		error: error => {
	// 			console.error("Error:", error);
	// 		}
	// 	});
	// }
	//
	// handlePrint(): void {
	// 	this.getOrderId();
	// }
	//
	// openPdfPreview(idExam: any, items: any) {
	// 	const id = idExam;
	// 	const dialogRef = this.matDialog.open(PdfPopupComponent, {
	// 		width: "800px",
	// 		height: "600px",
	// 		hasBackdrop: true,
	// 		data: {
	// 			getData: (item: any) =>
	// 				this.labService.getLabPDFPrintByDetailId(id, item.id).pipe(map((response: any) => response.data.pdf)),
	// 			getList: () => this.labService.getLabPDFPrintByExamId(id).pipe(map((response: any) => response.data))
	// 		}
	// 	});
	//
	// 	dialogRef.afterClosed().subscribe(result => {});
	// }
	//
	// handleStickerPrint(): void {
	// 	this.getLabRequestByOrderNo().subscribe({
	// 		next: ({ examinationIds, itemIds }) => {
	// 			this.openStickerTube(examinationIds);
	// 		},
	// 		error: error => {
	// 			console.error("Error:", error);
	// 		}
	// 	});
	// }
	//
	// openStickerTube(examIds: number[]) {
	// 	this.labService.getStickerInfoByExamIds(examIds).subscribe(response => {
	// 		const dialogRef = this.matDialog.open<PrintStickersTubeComponent>(PrintStickersTubeComponent, {
	// 			data: { data: response.data },
	// 			width: DIALOG_WIDTH_XL,
	// 			autoFocus: false
	// 		});
	// 		dialogRef.afterClosed().subscribe(result => {
	// 			// if (result === "reload") {
	// 			// 	// this.cdRef.detectChanges();
	// 			// }
	// 		});
	// 	});
	// }

	public onQuantityValueChanged(index: number) {
		this.calculateTotalPrice(index);
	}

	public calculateTotalPrice(index: number) {
		const rowsData = this.rowsData.at(index).controls;
		this.updateClicked.emit(this.rowsData.at(index));
	}

	public getLabPricing(rowIndex: number, itemid: number, pricingRoute: string) {
		this.corporateManagementWrapperService
			.getPricingById(itemid, pricingRoute)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					let unitPrice = 0;
					unitPrice = res?.opd_price ?? 0;
					this.setCalculatedUnitPrice(rowIndex, unitPrice);
				},
				error: err => {}
			});
	}

	setTotalGroupUnitPrice(rowIndex: number, unitPrice: number) {
		const priceControl = this.rowsData.at(rowIndex).controls;
		let price = priceControl["lab_item_unit_price"]?.value ?? 0;
		this.rowsData.at(rowIndex).patchValue({
			lab_item_unit_price: price + unitPrice
		});
	}

	setCalculatedUnitPrice(rowIndex: number, unitPrice: number) {
		this.rowsData.at(rowIndex).patchValue({
			lab_item_unit_price: unitPrice
		});
	}

	setDisableRow() {
		this.labDisabler = {
			disabled: (rowData: any) => {
				return rowData?.controls?.order_item_status?.value === this.patientOrderStatus.CANCELLED;
			}
		};
	}

	override ngOnDestroy(): void {
		if (this.langSubscription) {
			this.langSubscription.unsubscribe();
		}
	}

	onRowSelectionChanged(data: any[]): void {
		this.selectedItems = data;
		this.rowSelectionChanged.emit(this.selectedItems);
	}

	selectAll(): void {
		for (const form of this.labForm.controls.items.controls) {
			this._genericFormTableComponent.rowSelection.select(form);
		}
		this.onRowSelectionChanged(this._genericFormTableComponent.rowSelection.selected);
	}

	deselectAll(): void {
		this._genericFormTableComponent.rowSelection.clear();
		this.onRowSelectionChanged(this._genericFormTableComponent.rowSelection.selected);
	}
}
