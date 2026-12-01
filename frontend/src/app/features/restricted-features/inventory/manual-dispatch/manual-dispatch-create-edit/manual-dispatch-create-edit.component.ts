import { finalize, forkJoin, map, Observable, of, takeUntil } from "rxjs";

import { DecimalPipe } from "@angular/common";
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
import { StockTypeEnum } from "@shared/enums/inventory-master.enum";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { getCurrentDateTime, isNullOrUndefined } from "@shared/functions";
import {
	BatchForm,
	InventoryManualDispatchForm,
	ManualDispatchItemForm
} from "@shared/models/forms/inventory-manual-dispatch.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IInventoryMasterStockOverviewFilters } from "@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters";
import { InventoryManualDispatchPayload } from "@shared/models/payload/inventory-manual-dispatch.payload";
import { EnumV2ViewModel } from "@shared/models/view/enum-v2.view";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { InventoryManualWrapperServices } from "@shared/services/local-services/wrapper/inventory-manual.wrapper.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-manual-dispatch-create-edit",
	templateUrl: "./manual-dispatch-create-edit.component.html",
	styleUrl: "./manual-dispatch-create-edit.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryManual" }, DecimalPipe],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ManualDispatchCreateEditComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("item_name") itemNameTemplate!: TemplateRef<any>;
	@ViewChild("input_template") inputTemplate!: TemplateRef<any>;
	@ViewChild("mfd_date") mfdDateTemplate!: TemplateRef<any>;
	@ViewChild("exp_date") expDateTemplate!: TemplateRef<any>;
	@ViewChild("note_template") NoteTemplate!: TemplateRef<any>;
	@ViewChild("batch_template") batchTemplate!: TemplateRef<any>;

	@ViewChild("delete_row") deleteTemplate!: TemplateRef<any>;
	@ViewChild("itemName") itemName!: SelectComponent;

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
		private companyWrapperService: CompanyWrapperService
	) {
		super();
	}

	public isEditMode: boolean = false;
	public isLoading: boolean = false;
	public documentControl = new FormControl();
	public uploadDocumentEnum = UploadDocumentEnum;
	public columns: any[] = [];
	public isEdit: boolean = false;
	public isPopoverOpen: boolean = false;
	public noteControl = new FormControl("");
	public manualdispatchType: AutoCompleteOption<any>[];
	public manualdispatchToStockType: AutoCompleteOption<any>[];
	public stockSelected: InventoryMasterStockOverviewViewModel;
	public stockName: string;
	public isWaitingReceive: number;
	public organizationId: string;
	public listRadio: IRadio[];
	public manualDispatchForm: FormGroup<InventoryManualDispatchForm> = new FormGroup(new InventoryManualDispatchForm());
	public isPageLoading: boolean = true;
	public todayDate = getCurrentDateTime();
	public selectedNoteRowIndex: number | null = null;
	public selectedCategory: string = "Dispatch";
	public inventoryItemType: number;
	public batchSelectedOptions: Array<AutoCompleteOption<any>> = [];
	public stockTypeEnumOption: Array<AutoCompleteOption<EnumV2ViewModel>> = [];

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

	public itemNameFilter: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "item_id,item_name",
		is_active: 1,
		stock_overview: null,
		request_to_stock: null
	};

	public destinationStockAPiFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "stock_id,stock_name",
		is_active: 1
	};
	public manualReceieveAPiFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "item_name,received_no",
		is_active: 1
	};

	public priorityType$: Observable<IRadio[]> = this.sharedWrapperService
		.getEnumType({ enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_PRIORITY })
		.pipe(
			map(res => {
				const urgentData: IRadio[] = [
					{
						label: res[0].value as string,
						value: res[0].id,
						status: "success",
						checked: true
					},
					{
						label: res[1].value as string,
						value: res[1].id,
						status: "danger"
					}
				];

				this.manualDispatchForm.controls.priority.setValue(res[0].id);

				return urgentData;
			})
		);

	get rowsData(): FormArray {
		return this.manualDispatchForm.get("manual_dispatch_items") as FormArray;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	ngOnInit(): void {
		this.isPageLoading = true;
		this.isLoading = true;
		this.isEditMode = this.router.url.includes("edit") && this.activatedRoute.snapshot.params["dispatchItemId"];
		this.manualDispatchForm = this.fb.group(new InventoryManualDispatchForm());
		this.headerStockStateService._selectedStockInfo$.pipe(takeUntil(this.unsubscribe$)).subscribe(res => {
			if (res) {
				this.stockSelected = res;
				this.stockName = res?.stock_name;
				this.itemNameFilter.stock_overview = this.stockSelected.id;
				this.isWaitingReceive = res.waiting_receive === true ? 1 : 0;
				this.manualDispatchForm.controls.stock_detail.setValue(res.id);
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

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.getEnumData();

			this.isPageLoading = false;
			this.cdr.detectChanges();
		}, TABLE_LOAD_DELAY);
	}

	public addRow() {
		const newRow = this.fb.group<ManualDispatchItemForm>(new ManualDispatchItemForm(), {});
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
				next: (response: boolean) => {}
			});
	}

	private actionCallBack(index: number, item_id: number) {
		if (item_id) {
			return true;
		} else {
			this.rowsData.removeAt(index);
			return of({});
		}
	}

	public getEnumData() {
		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_CATEGORY }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_TYPE }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_TO_STOCK_TYPE }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.STOCK_TYPE })
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([resCate, resTypes, dispatchStockTypes, stockTypes]) => {
					this.listRadio = resCate.map(row => ({
						label: String(row.value),
						value: row.id,
						data: row
					}));
					this.listRadio[0].checked = true;

					this.manualDispatchForm.controls.manual_dispatch_category.setValue(this.listRadio[0].value);

					this.manualdispatchType = resTypes.map(item => ({
						id: item.id,
						value: item.value,
						data: item
					}));

					this.manualdispatchToStockType = dispatchStockTypes.map(item => ({
						id: item.id,
						value: item.value,
						data: item
					}));

					this.stockTypeEnumOption = stockTypes ?? [];
				}
			});
	}

	public destinationStockListApi = (filters: IInventoryMasterStockOverviewFilters | any) => {
		if (isNullOrUndefined(filters.is_active)) {
			filters.is_active = 1;
		}
		filters.waiting_receive = 1;
		filters.stock_type_id = [this.stockTypeEnumOption.find(_x => _x.value === StockTypeEnum.SUB)?.id];
		return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filters);
	};

	dispatchCateChangeHandler(selectedValue: any) {
		const selectedCategoryData = this.listRadio.find(item => item.value === selectedValue);
		if (selectedCategoryData) {
			const selectedLabel = selectedCategoryData.label;
			this.selectedCategory = selectedLabel!;

			if (selectedLabel === "Dispatch") {
				this.manualDispatchForm.controls.destination_stock.reset();
			} else if (selectedLabel === "Dispatch to Stock") {
				this.rowsData.reset();
				this.manualDispatchForm.controls.ref_receive_no.reset();
				this.cdr.markForCheck();
			}
		}
	}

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

	public onDispatchByValueChanged(staff: any) {
		this.manualDispatchForm.controls.dispatch_by_name.setValue(staff.value);
	}

	public itemNameListApi = (filters: ICommonFiltersV2 | any) => {
		if (!this.stockSelected?.id) {
			return of([]);
		}
		filters.stock_overview = this.stockSelected.id;
		filters.request_to_stock = this.itemNameFilter.request_to_stock;

		filters.is_active = 1;
		return this.inventoryMasterInventoryItemWrapperServices.getInventoryItemListAutocomplete(filters);
	};

	public manualReceieveItemListApi = (filters: any) => {
		return this.inventoryManualWrapperServices.getInventorManualReceieveAutoCompleteList(filters);
	};

	public onManualReceieveValueChanged(refReceive: any) {
		this.manualDispatchForm.controls.ref_receive_no?.setValue(refReceive.value);
	}

	public onDestinationStockChanged(data: AutoCompleteOption<InventoryMasterStockOverviewViewModel>) {
		this.rowsData.clear();

		if (data?.id) {
			this.itemNameFilter.request_to_stock = data.id;
			this.addRow();
		}
	}

	public fileRemoved(bucketId: any) {
		if (!bucketId) return;

		this.sharedWrapperService
			.deleteDocumentFileByEndpointNIds("inventory_manual_dispatch/inventory_manual_dispatch_files", parseInt(bucketId))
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
		this.manualDispatchForm.controls.document?.setValue(file.id);
	}

	public onItemNameValueChanged(selectedItem: any, index: number) {
		const row = this.rowsData.at(index);
		row.get("inventory_item_info")?.reset();
		row.get("inventory_type")?.reset();
		row.get("unit")?.reset();
		row.get("remaining_qty")?.reset();
		row.get("dispense_qty")?.reset();
		row.get("location")?.reset();
		row.get("mfd_date")?.reset();
		row.get("exp_date")?.reset();

		const isDuplicate = this.rowsData.controls.some((row, i) => {
			return i !== index && row.get("inventory_item_id")?.value === selectedItem?.id;
		});

		if (isDuplicate) {
			this.rowsData.at(index).get("inventory_item_id")?.setErrors({ custom: true });
		} else {
			this.rowsData.at(index).get("inventory_item_id")?.setErrors({ custom: false });
			this.rowsData.at(index).get("inventory_item_id")?.updateValueAndValidity();
		}

		const batchFormArray = row.get("batch") as FormArray;
		while (batchFormArray.length > 0) {
			batchFormArray.removeAt(0);
		}

		row.get("inventory_item_info")?.setValue(selectedItem?.id);
		row.patchValue({
			inventory_type: selectedItem?.data?.inventory_type?.name,
			unit: selectedItem?.data?.dispensing_unit?.unit_english,
			remaining_qty: selectedItem?.data?.remaining_qty,
			location: selectedItem.data?.location
		});
		this.inventoryItemType = selectedItem?.data?.inventory_type?.id;
		this.cdr.detectChanges();
	}

	public onCheckBatchAvaliable(row: FormGroup<ManualDispatchItemForm>, index: number): void {
		const inventoryItemId = row.get("inventory_item_id")?.value;
		const qty = this.rowsData.at(index).get("dispense_qty")?.value;

		const filter = {
			inventory_id: inventoryItemId,
			stock_id: this.stockSelected!.id,
			inventory_type_id: this.inventoryItemType,
			dispatch_qty: qty
		};

		if (!filter.dispatch_qty) {
			return;
		}

		this.inventoryManualWrapperServices
			.getAutoBatchSelection(filter)
			.pipe(
				map(response =>
					response.map((item: any) => ({
						id: item.batch_info.id,
						value: item.batch_info.batch_no,
						data: item
					}))
				)
			)
			.subscribe({
				next: response => {
					this.batchSelectedOptions = response;

					// Check for batch marked as selected (is_selected === 1)
					const firstBatch = this.batchSelectedOptions.find(batch => batch.data.is_selected === 1);

					if (firstBatch) {
						this.patchBatchForm(firstBatch, row);
						row.patchValue({
							mfd_date: firstBatch.data.mfd_date,
							exp_date: firstBatch.data.exp_date
						});
					}
				},
				error: err => {
					console.error("Error in subscription:", err);
					const errorMessage = err.error.data;
					console.log("errorMessage", errorMessage);
					this.utilityService.displayErrorSnackbarWithMessage(errorMessage);
				}
			});

		this.cdr.detectChanges();
	}

	public onBatchSelected(selectedBatch: any, row: FormGroup<ManualDispatchItemForm>): void {
		row.patchValue({
			mfd_date: selectedBatch.data.mfd_date,
			exp_date: selectedBatch.data.exp_date
		});

		this.patchBatchForm(selectedBatch, row);

		setTimeout(() => this.cdr.detectChanges(), 0);
	}

	private patchBatchForm(batch: any, row: FormGroup<ManualDispatchItemForm>): void {
		const batchFormArray = row.get("batch") as FormArray;

		if (batchFormArray.length === 0) {
			const newBatchGroup = new FormGroup<BatchForm>({
				id: new FormControl(batch.id),
				batch_no: new FormControl(batch.value.toString()),
				batch_qty: new FormControl(batch.data?.dispatch_qty)
			});
			batchFormArray.push(newBatchGroup);
		} else {
			const firstBatchControl = batchFormArray.at(0);
			firstBatchControl.get("id")?.setValue(batch.id);
			firstBatchControl.get("batch_no")?.setValue(batch.value);
			firstBatchControl.get("batch_qty")?.setValue(batch.data?.dispatch_qty);
		}
		batchFormArray.updateValueAndValidity();
		this.cdr.detectChanges();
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

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "8px",
				minWidth: "8px"
				// cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "inventoryManual"),
				valueFieldPath: ["item_name"],
				fieldId: "item_name",
				width: "380px",
				cellTemplate: this.itemNameTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryManual"),
				valueFieldPath: ["inventory_type"],
				fieldId: "inventory_type",
				width: "120px",
				formatter(rowData: FormGroup<ManualDispatchItemForm>) {
					return rowData.controls.inventory_type.value ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_du", {}, "inventoryManual"),
				valueFieldPath: ["unit"],
				fieldId: "unit",
				width: "100px",
				formatter(rowData: FormGroup<ManualDispatchItemForm>) {
					return rowData.controls.unit.value ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("remaining_qty", {}, "inventoryManual"),
				valueFieldPath: ["remaining_qty"],
				fieldId: "remaining_qty",
				width: "120px",
				formatter(rowData: FormGroup<ManualDispatchItemForm>) {
					return rowData.controls.remaining_qty.value ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("Dispense Qty (DU)", {}, "inventoryManual"),
				valueFieldPath: ["dispense_qty"],
				fieldId: "dispense_qty",
				width: "120px",
				cellTemplate: this.inputTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryManual"),
				valueFieldPath: ["batch_no"],
				fieldId: "batch_no",
				width: "120px",
				cellTemplate: this.batchTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("location", {}, "inventoryManual"),
				valueFieldPath: ["location"],
				fieldId: "location",
				width: "120px",
				formatter(rowData: FormGroup<ManualDispatchItemForm>) {
					return rowData.controls.location.value ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("mfd_date", {}, "inventoryManual"),
				valueFieldPath: ["mfd_date"],
				fieldId: "mfd_date",
				width: "120px",
				// cellTemplate: this.mfdDateTemplate
				formatter(rowData: FormGroup<ManualDispatchItemForm>) {
					return rowData.controls.mfd_date.value ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("exp_date", {}, "inventoryManual"),
				valueFieldPath: ["exp_date"],
				fieldId: "exp_date",
				width: "120px",
				// cellTemplate: this.expDateTemplate
				formatter(rowData: FormGroup<ManualDispatchItemForm>) {
					return rowData.controls.exp_date.value ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "inventoryManual"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "120px",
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

	public setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("inventory", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualDispatch}`
				},
				{
					label: this.translocoService.selectTranslate("inventory_manual_dispatch", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualDispatch}/list`
				}
			]
		});
	}

	public routeToBack() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualDispatch}`]);
	}

	public save() {
		if (this.manualDispatchForm.invalid) {
			this.manualDispatchForm.markAllAsTouched();
			return;
		}
		const formsVal = this.manualDispatchForm.getRawValue();

		const payload = InventoryManualDispatchPayload.mapFromFormModel(formsVal);

		this.inventoryManualWrapperServices
			.updateManualDispatch(payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("Update Successfully", {}, "inventoryManual");
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.routeToBack();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data ?? err.error ?? err);
				}
			});
	}
}
