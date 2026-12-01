/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { finalize, forkJoin, of, takeUntil } from "rxjs";

import { DecimalPipe } from "@angular/common";
import { HttpErrorResponse } from "@angular/common/http";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { getCurrentDateTime } from "@shared/functions";
import {
	InventoryManualReceiveForm,
	StockManualReceiveItemForm
} from "@shared/models/forms/inventory-manual-receive.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IInventoryMasterInventoryItemFilters } from "@shared/models/interfaces/filters/IInventoryMasterInventoryItemFilters";
import { InventoryManualReceivePayload } from "@shared/models/payload/inventory-manual-receive.payload";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { InventoryManualWrapperServices } from "@shared/services/local-services/wrapper/inventory-manual.wrapper.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-manual-receive-create-edit",
	templateUrl: "./manual-receive-create-edit.component.html",
	styleUrl: "./manual-receive-create-edit.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryManual" }, DecimalPipe],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ManualReceiveCreateEditComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("item_name") itemNameTemplate!: TemplateRef<any>;
	@ViewChild("input_template") inputTemplate!: TemplateRef<any>;
	@ViewChild("mfd_date") mfdDateTemplate!: TemplateRef<any>;
	@ViewChild("exp_date") expDateTemplate!: TemplateRef<any>;
	@ViewChild("note_template") NoteTemplate!: TemplateRef<any>;
	@ViewChild("batch_template") batchTemplate!: TemplateRef<any>;

	@ViewChild("delete_row") deleteTemplate!: TemplateRef<any>;
	@ViewChild("itemName") itemName: SelectComponent;

	public isEditMode: boolean = false;
	public isLoading: boolean = true;
	public isPageLoading: boolean = true;
	public manualReceiveForm: FormGroup<InventoryManualReceiveForm> = new FormGroup(new InventoryManualReceiveForm());

	public manualReceiveType: AutoCompleteOption<any>[];
	public documentControl = new FormControl();
	public uploadDocumentEnum = UploadDocumentEnum;
	public columns: any[] = [];
	public inventoryTypeId: number;

	public pageConfig: ICommonFilters = {
		q: {
			filters: { status: true },
			pageSize: DEFAULT_PAGE_SIZE,
			searches: {
				staffFullName: null,
				staffId: null,
				idCardNumber: null,
				registration: null,
				deptIdUlid: null,
				deptIdUlids: [],
				roleIds: []
			}
		},
		page: 1
	};

	public itemNameFilter: IInventoryMasterInventoryItemFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "item_id,item_name",
		is_active: 1
	};
	public stockSelected: InventoryMasterStockOverviewViewModel;
	public stockName: string;
	public organizationId: string;
	public isEdit: boolean = false;
	public isPopoverOpen: boolean = false;
	public noteControl = new FormControl("");
	public isRowLoading: boolean = false;
	public todayDate = getCurrentDateTime();
	public selectedNoteRowIndex: number | null = null;

	constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private inventoryManualWrapperServices: InventoryManualWrapperServices,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
		private inventoryMasterInventoryItemWrapperServices: InventoryMasterInventoryItemWrapperServices,
		private sharedWrapperService: SharedWrapperService,
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private headerStockStateService: InventoryHeaderStockStateService,
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private decimalPipe: DecimalPipe
	) {
		super();
	}

	ngOnInit() {
		this.isPageLoading = true;
		this.isLoading = true;
		this.isEditMode = this.router.url.includes("edit") && this.activatedRoute.snapshot.params["receiveItemId"];
		this.manualReceiveForm = this.fb.group(new InventoryManualReceiveForm());

		this.headerStockStateService._selectedStockInfo$.pipe(takeUntil(this.unsubscribe$)).subscribe(res => {
			if (res) {
				this.stockSelected = res;
				this.stockName = res.stock_name;
				this.itemNameFilter.stock_overview = res.id;
				this.manualReceiveForm.controls.stock_detail.setValue(Number(res.id));
				this.itemName?.loadDataFromServerV2();
				this.cdr.detectChanges();
			}
		});

		this.setTableConfig();
		if (this.rowsData.length === 0) this.addRow();

		setTimeout(() => {
			this.itemName?.loadDataFromServerV2();
			this.isLoading = false;
			this.cdr.detectChanges();
		}, 0);
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.getEnumData();
			this.getCompanyDetails();

			this.isPageLoading = false;
			this.cdr.detectChanges();
		}, TABLE_LOAD_DELAY);
	}

	get rowsData(): FormArray {
		return this.manualReceiveForm.get("stock_manual_receive_items") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	public addRow() {
		const newRow = this.fb.group<StockManualReceiveItemForm>(new StockManualReceiveItemForm());
		this.rowsData.push(newRow);
		this.rowsData.updateValueAndValidity();
		this.cdr.detectChanges();
	}

	public removeRow(index: number, item_id: number) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					deleteActionCallback: () => this.actionCallBack(index, item_id),
					successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					this.rowsData.updateValueAndValidity();
				}
			});
	}

	private getEnumData() {
		forkJoin([
			this.sharedWrapperService.getEnumType({
				enum_type: EnumTypesApiEnum.MANUAL_RECEIVE_TYPE
			}),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.INVENTORY_TYPE })
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([resType, inventoryTypes]) => {
					this.manualReceiveType = resType.map(item => ({
						id: item.id,
						value: item.value,
						data: item
					}));
				}
			});
	}

	private actionCallBack(index: number, item_id: number) {
		if (item_id) {
			return true; //this.otherSetupWrapperService.deleteItemStatus(itemStatuId);
		} else {
			this.rowsData.removeAt(index);
			return of({});
		}
	}

	private formatCurrency(value: any): string {
		if (!value) return "";
		const formattedValue = this.decimalPipe.transform(value, "1.2-2");
		return formattedValue ? `${formattedValue}.-` : "";
	}

	private setTableConfig() {
		const self = this;
		this.columns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "8px",
				minWidth: "8px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_name", {}, "inventoryManual"),
				valueFieldPath: ["item_name"],
				fieldId: "item_name",
				width: "380px",
				cellTemplate: this.itemNameTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryManual"),
				valueFieldPath: ["inventory_type"],
				fieldId: "inventory_type",
				width: "160px",
				formatter(rowData: FormGroup<StockManualReceiveItemForm>) {
					return rowData.controls.inventory_type.value ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_du", {}, "inventoryManual"),
				valueFieldPath: ["unit"],
				fieldId: "unit",
				width: "100px",
				formatter(rowData: FormGroup<StockManualReceiveItemForm>) {
					return rowData.controls.unit.value ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("receive_qty", {}, "inventoryManual"),
				valueFieldPath: ["receive_qty"],
				fieldId: "receive_qty",
				width: "80px",
				cellTemplate: this.inputTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryManual"),
				valueFieldPath: ["batch_no"],
				fieldId: "batch_no",
				width: "100px",
				cellTemplate: this.batchTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_price", {}, "inventoryManual"),
				valueFieldPath: ["unit_price"],
				fieldId: "unit_price",
				width: "100px",
				formatter(rowData: FormGroup<StockManualReceiveItemForm>) {
					return self.formatCurrency(rowData.controls.unit_price.value) ?? undefined;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("location", {}, "inventoryManual"),
				valueFieldPath: ["location"],
				fieldId: "location",
				width: "100px",
				formatter(rowData: FormGroup<StockManualReceiveItemForm>) {
					return rowData.controls.location.value ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("mfd_date", {}, "inventoryManual"),
				valueFieldPath: ["mfd_date"],
				fieldId: "mfd_date",
				width: "100px",
				cellTemplate: this.mfdDateTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("exp_date", {}, "inventoryManual"),
				valueFieldPath: ["exp_date"],
				fieldId: "exp_date",
				width: "100px",
				cellTemplate: this.expDateTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "inventoryManual"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "100px",
				cellTemplate: this.NoteTemplate
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "delete_row",
				width: "8px",
				minWidth: "8px",
				cellTemplate: this.deleteTemplate
			}
		];
	}

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data?.idUlid) {
						return;
					}
					this.organizationId = data?.idUlid;
				}
			});
	}

	public fileRemoved(bucketId: any) {
		if (!bucketId) return;

		this.sharedWrapperService
			.deleteDocumentFileByEndpointNIds("inventory_manual_receive/inventory_manual_receive_files", parseInt(bucketId))
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.utilityService.showSnackBarCloseLabel(res.data);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public fileAdded(file: any) {
		const files = this.documentControl.value;
		this.manualReceiveForm.controls.document.setValue(file.id);
	}

	public itemNameListApi = (filters: IInventoryMasterInventoryItemFilters) => {
		if (!this.stockSelected?.id) {
			return of([]);
		}
		filters.stock_overview = this.stockSelected.id;
		return this.inventoryMasterInventoryItemWrapperServices.getInventoryItemListAutocomplete(filters).pipe(
			finalize(() => {
				this.cdr.detectChanges();
			})
		);
	};

	public StaffListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = {
			status: true
		};
		return this.staffWrapperService.getOrganizationStaffsForAutocomplete(this.organizationId, pageConfig).pipe(
			finalize(() => {
				this.cdr.markForCheck();
			})
		);
	};

	public onItemNameValueChanged(selectedItem: any, index: number) {
		const row = this.rowsData.at(index);
		row.get("inventory_item_info")?.setValue(selectedItem?.id);
		row.patchValue({
			inventory_type: selectedItem?.data?.inventory_type?.name,
			unit: selectedItem?.data?.dispensing_unit?.unit_english,
			unit_price: selectedItem?.data?.fixed_unit_cost,
			location: selectedItem?.data?.location
		});

		this.cdr.detectChanges();
	}
	public onStaffValueChanged(data: any) {
		this.manualReceiveForm.controls.received_by_name.setValue(data.value);
	}

	public setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("inventory", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory_manual_receieve", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualReceive}`
				},
				{
					label: this.translocoService.selectTranslate("inventory_manual_receieve_list", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualReceive}/create`
				}
			]
		});
	}

	public routeToBack() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualReceive}`]);
	}

	public openNote(row: any, index: number) {
		this.isPopoverOpen = true;

		const currentNote = row.get("note").value;
		if (currentNote) {
			this.isEdit = false;
		} else {
			this.isEdit = true;
		}
		this.noteControl.patchValue(currentNote);
	}

	public noteChange(data: string) {
		this.noteControl.setValue(data);
	}

	public closeNote() {
		this.isPopoverOpen = false;
		this.isEdit = false;
	}

	public saveNote(index: number) {
		const row = this.rowsData.at(index);
		if (row) {
			row.get("note")?.setValue(this.noteControl.value);
		}
		this.closeNote();
	}

	public save() {
		if (this.manualReceiveForm.invalid) {
			this.manualReceiveForm.markAllAsTouched();
			return;
		}
		const formsVal = this.manualReceiveForm.getRawValue();
		const payload = InventoryManualReceivePayload.mapFromFormModel(formsVal);

		this.inventoryManualWrapperServices
			.updateManualReceieve(payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("Update Successfully", {}, "inventoryManual");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.routeToBack();
				},
				error: (error: HttpErrorResponse) => {
					const errMsg = error?.error?.data ?? error?.error ?? error;
					this.utilityService.displayErrorSnackbarWithMessage(errMsg);
				}
			});
	}
}
