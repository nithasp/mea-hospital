import { finalize, forkJoin, map, Observable, of, takeUntil } from "rxjs";

import { DecimalPipe } from "@angular/common";
import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { formatLocalDateTime, isNullOrUndefined, openFileInNewTab } from "@shared/functions";
import { InventoryManualDispatchForm } from "@shared/models/forms/inventory-manual-dispatch.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryManualReceiveNotepayload } from "@shared/models/payload/inventory-manual-receive.payload";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { InventoryManualWrapperServices } from "@shared/services/local-services/wrapper/inventory-manual.wrapper.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-manual-dispatch-view",
	templateUrl: "./manual-dispatch-view.component.html",
	styleUrl: "./manual-dispatch-view.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryManual" }, DecimalPipe]
})
export class ManualDispatchViewComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("item_name") itemNameTemplate!: TemplateRef<any>;
	@ViewChild("note_template") NoteTemplate!: TemplateRef<any>;
	@ViewChild("batch") batchTemplate!: TemplateRef<any>;

	public isLoading: boolean = false;
	public dispatchItemId: any;
	public viewDetils: any;
	public isPopoverOpen: boolean = false;
	public isEdit: boolean = false;
	public columns: any[] = [];
	public noteControl = new FormControl("");
	public receiveItemsList: Array<any>;
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public isFilterEmpty: boolean = true;
	public totalItems$: Observable<number>;
	public totalItems: number = 0;
	public listRadio: IRadio[];
	public manualDispatchForm: FormGroup<InventoryManualDispatchForm>;
	public stockSelected: InventoryMasterStockOverviewViewModel;
	public stockName: string;
	public isWaitingReceive: number;
	public batchSelectedOptions: Array<AutoCompleteOption<any>> = [];
	public manualdispatchType: AutoCompleteOption<any>[];
	public manualdispatchToStockType: AutoCompleteOption<any>[];
	public selectedCategory: string = "Dispatch";
	public documentControl = new FormControl();
	public uploadDocumentEnum = UploadDocumentEnum;
	public isDispatchToStock: boolean = false;
	public totalPurchase: string;

	formatLocalDateTime = formatLocalDateTime;

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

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

	public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
	}

	constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private inventoryManualWrapperServices: InventoryManualWrapperServices,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
		private sharedWrapperService: SharedWrapperService,
		private fb: FormBuilder,
		private matDialog: MatDialog,
		private headerStockStateService: InventoryHeaderStockStateService,
		private _decimalPipe: DecimalPipe
	) {
		super();
	}

	public priorityType$: Observable<IRadio[]> = this.sharedWrapperService
		.getEnumType({ enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_PRIORITY })
		.pipe(
			map(res => {
				const urgentData: IRadio[] = [
					{
						label: res[0].value as string,
						value: res[0].id,
						status: "success"
					},
					{
						label: res[1].value as string,
						value: res[1].id,
						status: "danger"
					}
				];
				return urgentData;
			})
		);

	ngOnInit() {
		this.activatedRoute.params.pipe(this.pickUntil()).subscribe(params => {
			this.dispatchItemId = params["dispatchItemId"] ?? null;
		});
		this.manualDispatchForm = this.fb.group(new InventoryManualDispatchForm());
		this.headerStockStateService._selectedStockInfo$.pipe(takeUntil(this.unsubscribe$)).subscribe(res => {
			if (res) {
				this.stockSelected = res;
				this.stockName = res?.stock_name;
				this.isWaitingReceive = res.waiting_receive === true ? 1 : 0;
			}
		});
		this.getEnumData().subscribe(() => {
			this.getManualdispatchById();
		});
	}
	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.getEnumData();
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public getEnumData(): Observable<any> {
		return forkJoin([
			this.sharedWrapperService.getEnumType({
				enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_CATEGORY
			}),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_TYPE }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.MANUAL_DISPATCH_TO_STOCK_TYPE })
		]).pipe(
			map(([resCate, resTypes, stockTypes]) => {
				this.listRadio = resCate.map(row => ({
					label: String(row.value),
					value: row.id
				}));

				this.manualdispatchType = resTypes.map(item => ({
					id: item.id,
					value: item.value,
					data: item
				}));

				this.manualdispatchToStockType = stockTypes.map(item => ({
					id: item.id,
					value: item.value,
					data: item
				}));
			})
		);
	}

	private getManualdispatchById() {
		this.inventoryManualWrapperServices
			.getInventorManualDispatchByid(this.dispatchItemId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.viewDetils = res;
					this.receiveItemsList = res.stock_manual_dispatch_items ?? [];
					this.batchSelectedOptions = this.receiveItemsList.flatMap(item => {
						return item.batch.map((batchItem: any) => {
							return {
								id: batchItem.id,
								value: batchItem.batch_info?.batch_no || "N/A",
								data: batchItem
							};
						});
					});

					this.manualDispatchForm.controls.manual_dispatch_category.patchValue(res.manual_dispatch_category?.id);

					// Check if listRadio is defined and not empty
					if (this.listRadio && this.listRadio.length > 0) {
						const selectedCategoryData = this.listRadio.find(item => item.value === res.manual_dispatch_category?.id);
						if (selectedCategoryData) {
							const selectedLabel = selectedCategoryData.label;
							this.selectedCategory = selectedLabel!;

							if (selectedLabel === "Dispatch") {
								this.manualDispatchForm.controls.ref_receive_id.patchValue(res.ref_receive?.id);
								this.manualDispatchForm.controls.ref_receive_no.patchValue(res.ref_receive_no);
							} else if (selectedLabel === "Dispatch to Stock") {
								this.isDispatchToStock = true;
								this.manualDispatchForm.controls.destination_stock.patchValue(res.destination_stock_detail?.id);
							}
						}
					}

					this.manualDispatchForm.controls.dispatch_note.patchValue(res.dispatch_note);
					this.manualDispatchForm.controls.priority.setValue(res.priority?.id);
					this.documentControl.setValue(res.document?.id);
					this.totalPurchase = this.formatCurrency(this.calculateTotalPurchaseCost(this.receiveItemsList));

					this.cdr.markForCheck();
				}
			});
	}

	public destinationStockListApi = (filters: ICommonFiltersV2 | any) => {
		if (isNullOrUndefined(filters.is_active)) {
			filters.is_active = 1;
		}
		filters.waiting_receive = this.isWaitingReceive;
		filters.stock_type_id = [this.stockSelected?.stock_type?.id];
		return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filters);
	};

	public manualReceieveItemListApi = (filters: any) => {
		return this.inventoryManualWrapperServices.getInventorManualReceieveAutoCompleteList(filters);
	};

	dispatchCateChangeHandler(data: any) {
		console.log("data", data);
	}

	public openNote(data: any) {
		this.isPopoverOpen = true;
		if (data !== null) {
			this.isEdit = false;
		} else {
			this.isEdit = true;
		}

		this.noteControl.patchValue(data);
	}

	public noteChange(data: any) {
		this.noteControl.setValue(data);
	}

	public closeNote() {
		this.isPopoverOpen = false;
		this.isEdit = false;
	}

	public saveNote(noteId: number) {
		this.closeNote();
		this.isLoading = false;

		let formData = {
			id: noteId,
			note: this.noteControl.value
		};

		let payload = InventoryManualReceiveNotepayload.mapFromFormModel(formData);

		this.inventoryManualWrapperServices
			.updateManualDispatchNote(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.isPopoverOpen = false;
					const successMessage = this.translocoService.translate(
						"dispatch_note_updated_successfully",
						{},
						"inventoryManual"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);

					this.getManualdispatchById();
					this.cdr.markForCheck();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "8px",
				minWidth: "8px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "inventoryManual"),
				valueFieldPath: ["item_name"],
				fieldId: "item_name",
				width: "120px",
				cellTemplate: this.itemNameTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryManual"),
				valueFieldPath: ["inventory_type"],
				fieldId: "inventory_type",
				width: "120px",
				formatter(row: any) {
					return row.inventory_item_info?.inventory_type?.name ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_du", {}, "inventoryManual"),
				valueFieldPath: ["unit"],
				fieldId: "unit",
				width: "100px",
				formatter(row: any) {
					return row.inventory_item_info?.dispensing_unit?.unit_english ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("remaining_qty", {}, "inventoryManual"),
				valueFieldPath: ["remaining_qty"],
				fieldId: "remaining_qty",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("dispatch_qty", {}, "inventoryManual"),
				valueFieldPath: ["dispense_qty"],
				fieldId: "dispatch_qty",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryManual"),
				valueFieldPath: ["batch"],
				fieldId: "batch_no",
				width: "120px",
				cellTemplate: this.batchTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("location", {}, "inventoryManual"),
				valueFieldPath: ["location"],
				fieldId: "location",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("mfd_date", {}, "inventoryManual"),
				valueFieldPath: ["mfd_date"],
				fieldId: "mfd_date",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("exp_date", {}, "inventoryManual"),
				valueFieldPath: ["exp_date"],
				fieldId: "exp_date",
				width: "120px"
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
				minWidth: "8px"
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

	public onPrint(): void {
		this.matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printManualDispatchPrint,
				filters: {
					id: this.dispatchItemId
				}
			}
		});
	}

	public printManualDispatchPrint = (filters: { id: number; language: number; languageName: string }) => {
		const filterPayload = { id: filters.id, lang: filters.languageName };
		return this.inventoryManualWrapperServices.getManualDispatchPrint(filterPayload);
	};

	private calculateTotalPurchaseCost(items: any[]): number {
		let total = 0;

		items.forEach(item => {
			const quantity = item.quantity;
			const unitPrice = item.unit_price;
			const dispenseQty = item.dispense_qty;

			const batchTotal = quantity * unitPrice * dispenseQty;
			total += batchTotal;
		});

		return total;
	}

	private formatCurrency(value: number): string {
		const formattedValue = this._decimalPipe.transform(value, "1.2-2");
		return formattedValue ? `${formattedValue}.-` : "";
	}

	openFile(bucketId: any) {
		this.sharedWrapperService
			.getDocuments("application/image", `bucket/${bucketId}`)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					openFileInNewTab(res);
				}
			});
	}
}
