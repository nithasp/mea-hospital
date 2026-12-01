import {
	AfterViewInit,
	ChangeDetectionStrategy,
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
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { PatientOrderCustomForm, PatientOrderCustomOrderForm } from "@shared/models/forms/patient-order-custom.form";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { merge } from "rxjs";
import { CheckHistoryReasonRequiredWrapperComponent } from "../../check-history-reason-required-wrapper/check-history-reason-required-wrapper.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { getCurrentLocalDateTime } from "@shared/functions";
import { IndividualOrderTablesComponent } from "../individual-order-tables.component";
import { IPatientOrderDoctor } from "../../patient-order-doctor/patient-order";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-custom-order",
	templateUrl: "./custom-order.component.html",
	styleUrls: ["./custom-order.component.scss"]
})
export class CustomOrderComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() customForm: FormGroup<PatientOrderCustomOrderForm>;
	@Input() mode: "add" | "edit" = "add";
	@Input({ required: true }) severityList: IChipSet[] = [];
	@Input() previousOrders: any = {};
	@Input() shouldCheckHistory: boolean = true;
	@Input() staffTypes: IMasterData | undefined | null;
	@Input() masterTypes: IPageableData<IMasterData>;
	@Input() componentFrom: string = "";
	@Input() orderTypeList: Array<AutoCompleteOption<any>> = [];
	@Input() orderTypeColor: Map<string, StatusEnum>;
  @Input() isMasterPackage: boolean = false;
  @Input() isCustomPrice: boolean = false;
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};

	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() updateClicked = new EventEmitter<FormGroup<PatientOrderCustomForm>>();

	@ViewChild(IndividualOrderTablesComponent) private _individualOrderTablesComponent: IPatientOrderDoctor;

	protected isLoading: boolean = false;
	protected isViewOnly: boolean = false;
	protected checkedItemName: string;
	protected checkHistoryFlag: number;
	protected notifyFlagVisible: boolean = false;
	protected columns: Array<any> = [];
	protected pageConfig = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	protected getNurses = (pageConfig: ICommonFilters, search: string) => {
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

	private currentRoute: string;
	private companyDetails: CompanyViewModel;
	private currentPatientVisit: VisitViewModel;

	protected readonly patientOrderStatus = PatientOrderStatusEnum;
	protected readonly shortcutEnum = ShortcutEnum;
	protected readonly currentDate = getCurrentLocalDateTime();
	protected readonly orderTypeEnum = OrderTypeEnum;

	constructor(
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private activatedRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit() {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		this.currentRoute = this.router.routerState.snapshot.url;
   
    merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
      .pipe(this.pickUntil())
      .subscribe(res => {
        if (res) {
          this.currentPatientVisit = res;
        }
        if (res?.isBillPaid) this.isViewOnly = true;
      });

		if (this.mode === "add" && this.rowsData.length === 0) this.addRow();

		this.getCompany();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["previousOrders"]) {
			if (this.mode === "add" && this.rowsData.length === 0) this.addRow();
			this.patchPreviousOrders(this.previousOrders, this.rowsData.length - 1);
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();

			if (this._individualOrderTablesComponent?.form()) {
				this._individualOrderTablesComponent
					.form()
					.doctorControl.valueChanges.pipe(this.pickUntil())
					.subscribe(res => {
						for (const formControl of this.customForm.controls.items.controls) {
							formControl.controls.doctor_uuid.setValue(res);
						}
					});
				this._individualOrderTablesComponent
					.form()
					.onBehalfControl.valueChanges.pipe(this.pickUntil())
					.subscribe(res => {
						for (const formControl of this.customForm.controls.items.controls) {
							formControl.controls.is_on_behalf.setValue(res);
						}
					});
			}
		}, TABLE_LOAD_DELAY);
	}

	get rowsData(): FormArray<FormGroup<PatientOrderCustomForm>> {
		return this.customForm.controls.items;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	protected changeSeverity(selectedId: any, index: number) {
		this.rowsData.at(index).patchValue({ severity_id: selectedId });
		this.valueUpdated(index);
	}

	protected getActiveSeverity(severityID: number): IChipSet {
		return this.severityList.find(row => row.id === severityID) ?? this.severityList[0];
	}

	protected addRow() {
		this.rowsData.markAllAsTouched();
		this.rowsData.push(this.fb.group(new PatientOrderCustomForm()));
		this.rowsData.at(-1).controls.order_type.setValue(this.orderTypeList.at(0));
		this.rowsData.at(-1).controls.is_on_behalf.setValue(this.rowsData.at(-2)?.value.is_on_behalf ?? null);
		this.rowsData.at(-1).controls.doctor_uuid.setValue(this.rowsData.at(-2)?.value.doctor_uuid ?? null);
	}

	protected deleteRow(index: number, orderItemId: number | null = null) {
		if (orderItemId) {
			const rowIndex = this.rowsData.controls.findIndex(row => row.controls.order_item_id.value === orderItemId);

			if (rowIndex > -1) {
				this.rowsData.removeAt(index);
			}
		} else {
			this.rowsData.removeAt(index);
		}
	}

	protected deleteCatalog(catalogId: number | string) {
		this.rowsData.clear();
		this.deleteCatalogClicked.emit(catalogId);
	}

	protected isEditMode(row: FormGroup<PatientOrderCustomForm>) {
		return (
			!this.isViewOnly &&
			(this.mode === "add" ||
				row.controls.order_item_status.value === this.patientOrderStatus.PENDING ||
				!row.controls.order_item_status.value)
		);
	}

	protected valueUpdated(index: number) {
		if (this.mode === "edit") {
			this.updateClicked.emit(this.rowsData.at(index));
		}
	}

	protected selectionChanged(selectedValue: any, index: number) {
		if (selectedValue) {
			this.rowsData.at(index).patchValue({});

			if (!this.rowsData.at(index).controls.severity_id.value) {
				this.rowsData.at(index).patchValue({
					severity_id: Number(this.severityList[0].id)
				});
			}

			this.valueUpdated(index);
			if (this.currentPatientVisit.patientIdUlid)
				this.patientOrderCheckHistory(index, selectedValue.id, selectedValue.value);
		} else {
			let orderType = this.rowsData.at(index).controls.order_type.value;
			this.rowsData.at(index).reset();
      this.rowsData.at(index).controls.order_type.setValue(orderType);
		}
	}

	// protected getActiveOrderType(typeId: number): IChipSet {
	// 	return this.orderTypeList.find(row => row.id === typeId) ?? this.orderTypeList[0];
	// }

	public changeOrderType(selectedId: any, index: number) {
    	let orderType = this.orderTypeList.find(row => row.id === selectedId);
		this.rowsData.at(index).patchValue({ order_type: orderType });
		this.valueUpdated(index);
	}

	getOrderTypeValue(data:any){
		return this.orderTypeList.find(row => row.id === data?.value?.id)?.value as string;
	}


	private patchPreviousOrders(selectedValue: any, index: number) {
		if (selectedValue?.data?.custom_item_id) {
			delete selectedValue?.data.order_id;
			this.rowsData.at(index).patchValue({ ...selectedValue.data });
			this.rowsData.at(index).controls.order_item_status.reset();
		} else if (selectedValue?.data?.id) {
			this.rowsData.at(index).patchValue({
				custom_item_id: selectedValue.data.id
			});
			this.selectionChanged(selectedValue, index);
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

	private openOrderConfirmationDialog(itemIndex: number) {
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

	private getCompany(): void {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.companyDetails = response;
				},
				error: err => {}
			});
	}


	onSelectNurse(selectedValue: any, index: number) {
		if (selectedValue.data) {
			this.rowsData.at(index).patchValue({
				staff_uuid: selectedValue.data.idUlid,
				staff_name: selectedValue.data.fullName
			});
			this.valueUpdated(index);
		}
	}

	private setTableConfig() {
		if (this.componentFrom === PatientOrderTpeEnum.ORDER_SHEET) {
			this.columns = [
				{
					columnLabel: this.translocoService.selectTranslate("special_request", {}, "opd"),
					valueFieldPath: ["request"],
					fieldId: "request",
					width: "35%"
				},
				{
					columnLabel: this.translocoService.selectTranslate("assigned_to", {}, "opd"),
					valueFieldPath: ["assigned_id"],
					fieldId: "assigned_id",
					width: "15%"
				},
				{
					columnLabel: this.translocoService.selectTranslate("order_type", {}, "opd"),
					valueFieldPath: ["order_type"],
					fieldId: "order_type",
					width: "10%"
				},
				{
					columnLabel: this.translocoService.selectTranslate("start_date", {}, "opd"),
					valueFieldPath: ["start_date", "start_time"],
					fieldId: "start_date_time",
					width: "15%"
				},
				{
					columnLabel: this.translocoService.selectTranslate("note", {}, "opd"),
					valueFieldPath: ["note"],
					fieldId: "note",
					width: "10%"
				}
			];
		}
	}
}
