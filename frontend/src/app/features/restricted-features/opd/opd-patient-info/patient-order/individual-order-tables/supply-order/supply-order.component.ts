import { finalize, merge } from "rxjs";

import {
	AfterViewInit,
	Component,
	ChangeDetectorRef,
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
import {
	CURRENCY_SYMBOL,
	DEFAULT_PAGE_SIZE,
	DIALOG_WIDTH,
	MODAL_WIDTH,
	TABLE_LOAD_DELAY
} from "@shared/constants/utility";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { PatientOrderSupplyForm, PatientOrderSupplyOrderForm } from "@shared/models/forms/patient-order-supply.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CorpSupplyItemWrapperService } from "@shared/services/local-services/wrapper/corp-supply-item-wrapper.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { CheckHistoryReasonRequiredWrapperComponent } from "../../check-history-reason-required-wrapper/check-history-reason-required-wrapper.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { formatChipset, getCurrentInstitution, getCurrentLocalDateTime, getCurrentNursingStation } from "@shared/functions";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { IndividualOrderTablesComponent } from "../individual-order-tables.component";
import { IPatientOrderDoctor } from "../../patient-order-doctor/patient-order";
import { QuantityConfirmDialogComponent } from "../medication-orders/quantity-confirm-dialog/quantity-confirm-dialog.component";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { BillingStatusEnum } from "@shared/enums/billing-status.enum";
import { ITableColumn, ITableRowDisabler, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { PATIENT_ORDER_TOKEN } from "../shared/patient-order.token";
import { IPatientOrder } from "../shared/patient-order.interface";
import { GenericFormTableComponent } from "@ui/tables/generic-table/generic-form-table/generic-form-table.component";
import { MedicalOrderTypeEnum } from "@shared/enums/medical-order-type.enum";
import { InventoryMasterBatchNoViewModel } from "@shared/models/view/inventory-master-batch-no.view";
import { NurseStationJavaViewModel } from "@shared/models/view/nurse-station.view";

@Component({
	selector: "app-supply-order",
	templateUrl: "./supply-order.component.html",
	styleUrls: ["./supply-order.component.scss"],
	providers: [
		{
			provide: PATIENT_ORDER_TOKEN,
			useExisting: SupplyOrderComponent
		}
	]
})
export class SupplyOrderComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges, IPatientOrder {
	@Input() supplyForm: FormGroup<PatientOrderSupplyOrderForm>;
	@Input() mode: "add" | "edit" = "add";
	@Input() previousOrders: number[] = [];
	@Input({ required: true }) outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
	@Input() shouldCheckHistory: boolean = true;
	@Input() componentFrom: string = "";
	@Input() orderTypeList: Array<AutoCompleteOption<any>> = [];
	@Input() orderTypeColor: Map<string, StatusEnum>;
	@Input() orderOrigin: string | any = "";
	@Input() visitOrderType: "OPD" | "IPD";
	@Input() isFavoriteOrder: boolean = false;
	@Input() isRowSelectable: boolean = false;
	@Input() customColumns: ITableColumn<FormGroup<PatientOrderSupplyOrderForm>>[];
	@Input() isMasterPackage: boolean = false;
	@Input() isCustomPrice: boolean = false;
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};

	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() rowDeleted = new EventEmitter<number | string>();
	@Output() updateClicked = new EventEmitter<FormGroup<PatientOrderSupplyForm>>();
	@Output() totalSupplySelfPayPrice = new EventEmitter<number>();
	@Output() rowSelectionChanged = new EventEmitter<any[]>();

	@ViewChild(IndividualOrderTablesComponent) private _individualOrderTablesComponent: IPatientOrderDoctor;
	@ViewChild(GenericFormTableComponent) private _genericFormTableComponent: GenericFormTableComponent;
	@Input() medicalPackage: boolean = false;

	public currentPatientVisit: VisitViewModel;
	public isLoading: boolean = false;
	public columns: any[] = [];
	public patientOrderStatus = PatientOrderStatusEnum;
	public isEdit: boolean = false;

	public checkHistoryFlag: number;
	public notifyFlagVisible: boolean = false;
	public checkedItemName: string;
  public stationUuid: string = getCurrentNursingStation();

	public pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	public itemNameFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "item_id,item_name_english,search_keyword",
		is_active: 1
	};

	public supplyTypeOption: AutoCompleteOption<any>[] = [];
	public fetchingCheckAlerts: boolean[] = [];
	private currentRoute: string;
	public isViewOnly: boolean = false;
	public currentDate = getCurrentLocalDateTime();
	public orderTypeEnum = OrderTypeEnum;
	public shortcutEnum = ShortcutEnum;
	public examinationIds: number[];
	public maximumQuantity: number = 50;
	public supplyDisabler: ITableRowDisabler = {};
	public selectedItems: any[] = [];

  protected readonly MedicalOrderTypeEnum = MedicalOrderTypeEnum;

	constructor(
		private patientOrderWrapperService: PatientOrderWrapperService,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private supplyService: CorpSupplyItemWrapperService,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private cdRef: ChangeDetectorRef,
		private activatedRoute: ActivatedRoute
	) {
		super();

		this.listenVisitChanges();
	}

	ngOnInit(): void {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];

		if (this.mode === "add" && this.rowsData.length === 0) this.addRow();

		this.getSupplyType();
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
						for (const formControl of this.supplyForm.controls.items.controls) {
							formControl.controls.ipd_doctor_uuid.setValue(res);
						}
					});
				this._individualOrderTablesComponent
					.form()
					.onBehalfControl.valueChanges.pipe(this.pickUntil())
					.subscribe(res => {
						for (const formControl of this.supplyForm.controls.items.controls) {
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

	public calculateTotalSelfPayPrice(price: number, index: number) {
		this.rowsData.at(index).controls.self_pay_price.setValue(price);
		let totalSelfPayPrice = 0;
		this.rowsData.controls.forEach((group: FormGroup) => {
			const selfPayPrice = group.get("self_pay_price")?.value || 0;
			totalSelfPayPrice += +selfPayPrice;
		});

		this.totalSupplySelfPayPrice.emit(totalSelfPayPrice);
	}

	private patchPreviousOrders(selectedValue: any, index: number) {
		if (selectedValue?.data?.supply_master) {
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
				supply_master: selectedValue.data.id,
				is_reload: true
			});
			selectedValue.id = selectedValue.data.id;
			selectedValue.value = selectedValue.data.item_name_english;
			this.selectionChanged(selectedValue, index);
		}
	}

  public outletListApi  = (filters: ICommonFiltersV2 | any) => {
    filters.mso_id_ulid = getCurrentInstitution();
    return this.patientOrderWrapperService.getAutoCompleteOutlet(filters);
  }

  public setBatchValidators(index: number){
    this.rowsData.at(index).get('batch')?.setValidators([Validators.required]);
    this.rowsData.at(index).get('batch')?.updateValueAndValidity();
  }

  public removeBatchValidators(index: number){
    this.rowsData.at(index).get('batch')?.clearValidators();
    this.rowsData.at(index).get('batch')?.updateValueAndValidity();
  }

  public checkOwnStock(data: AutoCompleteOption<NurseStationJavaViewModel>, index: number){
    if(data.data.station_type == 'OPD' || data.data.station_type == 'IPD'){
      this.rowsData.at(index).get('is_own_stock')?.setValue(true);
      return true;
    }else{
      this.rowsData.at(index).get('is_own_stock')?.setValue(false);
      return false;
    }
  }

  public outletChanged(data: AutoCompleteOption<NurseStationJavaViewModel>,index: number, row: any){
    this.rowsData.at(index).get('outlet_Uuid')?.setValue(data?.data?.id_ulid);
    this.rowsData.at(index).get('batch')?.setValue(null);
    this.rowsData.at(index).get('batch_options')?.setValue([]);
    if(!this.checkOwnStock(data, index)){
      this.removeBatchValidators(index);
      return;
    }
    this.setBatchValidators(index);

    if(!this.rowsData.at(index).get('supply_quantity')!.value){
      return;
    }
    this.getBatch(data?.data?.id_ulid,index);

  }

  public constructChipSet(data: string[]){
    return formatChipset(data, false);
  }

  public getBatch(outletId: string, index: number){
    const id = this.rowsData.at(index).get('selected_supply_item')?.value?.inventory_item_info?.id;
    const qty = this.rowsData.at(index).get('supply_quantity')!.value;
    if(!id || !qty){
      return;
    }
    const payload = {
      inventory_item_id: id,
      station_uuid: outletId,
      dispense_qty: qty
    }
    this.rowsData.at(index).get('batchLoading')?.setValue(true);
    this.rowsData.at(index).get('batch')?.setValue(null);
    this.rowsData.at(index).get('batch_options')?.setValue([]);
    this.patientOrderWrapperService.getBatch(payload)
    .pipe(this.pickFirstOrUntil(),
    finalize(() => {
      this.rowsData.at(index).get('batchLoading')?.setValue(false);
      this.cdRef.detectChanges();
    }))
    .subscribe({
      next: response => {
        this.rowsData.at(index).get("batch")?.setValue(null);
        this.rowsData.at(index).get("batch")?.setErrors(null);

        this.rowsData.at(index).get('batch_options')?.setValue(response);
        const batchNameResponse = response.length == 0 ? [] : response.filter(item => item?.data?.is_selected == 1).map(item => item.id);
        const patchedResponse = response.length == 0 ? [] : response.filter(item => item?.data?.is_selected == 1);

        this.rowsData
          .at(index)
          .get("batch")
          ?.setValue(batchNameResponse.length > 0 ? batchNameResponse : response.length ? [response[0]?.id] : []);
        this.batchSelected(batchNameResponse.length > 0 ? patchedResponse : response.length ? [response[0]] : [], index);
      },
      error: err => {
        this.rowsData.at(index).get('batch')?.setErrors({ stockNotAvailable: true });
      } 
    })

  }

  public initialOutletSelected(data: AutoCompleteOption<NurseStationJavaViewModel>, index: number){
    this.rowsData.at(index).get('outlet_Uuid')?.setValue(data?.data?.id_ulid);
    if(this.checkOwnStock(data, index)) return this.setBatchValidators(index);
    this.removeBatchValidators(index);
  }

  public batchSelected(data: AutoCompleteOption<InventoryMasterBatchNoViewModel>[], index: number){
    const totalRemainingQty = data.reduce((sum, item) => sum + (item.data?.remaining_item_qty || 0), 0);
    const quantity = this.rowsData.at(index).get('supply_quantity')!.value!;
    if(totalRemainingQty < quantity){
      this.rowsData.at(index).get("batch")!.setErrors({ insufficientQuantity: true });
    }
    else{
      this.rowsData.at(index).get("batch")!.setErrors(null);
      this.rowsData.at(index).get('batch')?.setValidators([Validators.required]);
      this.rowsData.at(index).get('batch')?.updateValueAndValidity();
    }
  }

	public selectionChanged(selectedData: any, index: number) {
		if (selectedData) {
			this.rowsData.at(index).patchValue({
				supply_type: selectedData.data?.supply_type,
				instruction: selectedData.data?.instruction,
				instruction_local: selectedData.data?.instruction_local,
				supply_item_name: selectedData.data?.item_name_english,
				supply_item_id: selectedData.data?.item_id,
				supply_type_name: selectedData.data?.supply_type_obj?.supply_type,
				supply_quantity: selectedData.data?.default_quantity,
				maximum_quantity: selectedData.data?.maximum_quantity,
				supply_quantity_name: selectedData.data?.dispensing_unit_english_obj?.unit_english,
				unit_id: selectedData.data?.dispensing_unit_english_obj?.id,
				price: selectedData.data?.pricing?.opd_price ?? 0,
				supply_item_price: selectedData.data?.pricing?.opd_price ?? 0,
				order_alert: null,
        unit: selectedData.data.dispensing_unit_english,
        selected_supply_item: selectedData?.data
			});

			this.valueUpdated(index);

			this.patientOrderCheckHistory(index, selectedData.id, selectedData.value);
		} else {
			let orderType = this.rowsData.at(index).controls.ipd_order_type.value;
			this.rowsData.at(index).reset();
			this.rowsData.at(index).controls.ipd_order_type.setValue(orderType);
		}
	}

	get rowsData(): FormArray<FormGroup<PatientOrderSupplyForm>> {
		return this.supplyForm.controls.items;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public addRow() {
		this.rowsData.markAllAsTouched();
		this.rowsData.push(this.fb.group(new PatientOrderSupplyForm()));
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
					.deleteMasterMedicalPacakge(rowsData?.id?.value as number, "Supply")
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

	public valueUpdated(index: number) {
		if (this.mode === "edit") {
			this.updateClicked.emit(this.rowsData.at(index));
		}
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
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "opd"),
				valueFieldPath: ["supply_master"],
				fieldId: "supply_master",
				width: "20rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("supply_type", {}, "opd"),
				valueFieldPath: ["supply_type"],
				fieldId: "supply_type",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("instruction", {}, "opd"),
				valueFieldPath: ["instruction"],
				fieldId: "instruction",
				hide: this.isMasterPackage
			},
			{
				columnLabel: this.translocoService.selectTranslate("quantity_du", {}, "opd"),
				valueFieldPath: ["supply_quantity"],
				fieldId: "supply_quantity",
				width: "8rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("outlet", {}, "opd"),
				valueFieldPath: ["outlet"],
				fieldId: "outlet",
				width: "8rem",
				hide: this.isMasterPackage
			},
      {
        columnLabel: this.translocoService.selectTranslate("batch_no", {}, "opd"),
        valueFieldPath: ["batch"],
        fieldId: "batch",
        width: "11rem",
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
// TODO fix the update_by_name  
		// if (this.mode == "edit") {
		// 	this.columns.splice(this.columns.length - 1, 0, this.ordered_by);
		// }

		if (this.componentFrom === PatientOrderTpeEnum.ORDER_SHEET) {
			this.columns.splice(5, 0, {
				columnLabel: this.translocoService.selectTranslate("order_type", {}, "opd"),
				valueFieldPath: ["order_type"],
				fieldId: "order_type",
				width: "8rem"
			});
			this.columns.splice(6, 0, {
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
		this.fetchingCheckAlerts[itemIndex] = true;
		this.patientOrderWrapperService
			.checkPatientOrderHistory(itemId, this.currentPatientVisit.patientIdUlid, "supply")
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
						if (this.formValues.find((row, index) => row.supply_master === itemId && index != itemIndex)) {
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

	public itemNameApi = (filters: ICommonFiltersV2 | any) => {
		return this.patientOrderWrapperService.getAuoCompleteSupply(filters);
	};

	private getSupplyType() {
		this.supplyService
			.getSupplyType({})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.supplyTypeOption = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public checkMaxDispensingQty(index: number) {
		const supply_quantity = this.rowsData.at(index).controls.supply_quantity.value ?? 0;
		const maximum_quantity = this.rowsData.at(index).controls.maximum_quantity.value;

		if (maximum_quantity && supply_quantity > maximum_quantity) {
			this.notifyFlagVisible = true;
			this.checkHistoryFlag = 2;
		} else {
			this.notifyFlagVisible = false;
		}

		if (supply_quantity > this.maximumQuantity) {
			const quantityDialog = this.matDialog.open(QuantityConfirmDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					maximumQuantity: this.maximumQuantity
				}
			});

			quantityDialog
				.afterOpened()
				.pipe(this.pickFirstOrUntil())
				.subscribe(res => console.log(res));

			quantityDialog
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe(res => {
					if (typeof res == "number") {
						this.rowsData.at(index).controls.supply_quantity.setValue(res);
           this.getBatch(this.rowsData.at(index).get('outlet_Uuid')!.value!, index);
					} else {
						this.rowsData.removeAt(index);
					}
				});
		}else{
      this.getBatch(this.rowsData.at(index).get('outlet_Uuid')!.value!, index);
    }
	}
	public isEditMode(row: FormGroup<PatientOrderSupplyForm>) {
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

	// public getActiveOrderType(typeId: number): IChipSet {
	// 	return this.orderTypeList.find(row => row.id === typeId) ?? this.orderTypeList[0];
	// }
	setDisableRow() {
		this.supplyDisabler = {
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
		for (const form of this.supplyForm.controls.items.controls) {
			this._genericFormTableComponent.rowSelection.select(form);
		}
		this.onRowSelectionChanged(this._genericFormTableComponent.rowSelection.selected);
	}

	deselectAll(): void {
		this._genericFormTableComponent.rowSelection.clear();
		this.onRowSelectionChanged(this._genericFormTableComponent.rowSelection.selected);
	}
}
