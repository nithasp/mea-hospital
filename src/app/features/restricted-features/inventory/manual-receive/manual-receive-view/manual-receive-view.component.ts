/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { finalize, Observable, of } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { formatLocalDateTime, openFileInNewTab } from "@shared/functions";
import { InventoryManualReceiveNotepayload } from "@shared/models/payload/inventory-manual-receive.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { InventoryManualWrapperServices } from "@shared/services/local-services/wrapper/inventory-manual.wrapper.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";

@Component({
	selector: "app-manual-receive-view",
	templateUrl: "./manual-receive-view.component.html",
	styleUrl: "./manual-receive-view.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryManual" }]
})
export class ManualReceiveViewComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("item_name") itemNameTemplate!: TemplateRef<any>;
	@ViewChild("note") NoteTemplate!: TemplateRef<any>;

	public isLoading: boolean = false;
	public receiveItemId: any;
	public viewDetils: any;
	public isPopoverOpen: boolean = false;
	public isEdit: boolean = false;

	public noteControl = new FormControl("");
	public receiveItemsList: Array<any>;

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
		private headerStockStateService: InventoryHeaderStockStateService
	) {
		super();
	}

	public columns: Array<any> = [];

	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public isFilterEmpty: boolean = true;
	totalItems$: Observable<number>;
	totalItems: number = 0;

	formatLocalDateTime = formatLocalDateTime;

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
	}

	ngOnInit() {
		this.activatedRoute.params.pipe(this.pickUntil()).subscribe(params => {
			this.receiveItemId = params["receiveItemId"] ?? null;
		});
		this.getManualreceiveById();
	}
	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	private getManualreceiveById() {
		this.inventoryManualWrapperServices
			.getManualReceiveById(this.receiveItemId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.viewDetils = res;
					this.receiveItemsList = res.stock_manual_receive_items ?? [];
					this.cdr.markForCheck();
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
				minWidth: "8px",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_name", {}, "inventoryManual"),
				valueFieldPath: ["item_name"],
				fieldId: "item_name",
				width: "240px",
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
				columnLabel: this.translocoService.selectTranslate("receive_qty", {}, "inventoryManual"),
				valueFieldPath: ["receive_qty"],
				fieldId: "receive_qty",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("batch_no", {}, "inventoryManual"),
				valueFieldPath: ["batch_no"],
				fieldId: "batch_no",
				width: "120px",
				formatter(row: any) {
					return row?.batch_info?.batch_no ?? "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit_price", {}, "inventoryManual"),
				valueFieldPath: ["unit_price"],
				fieldId: "unit_price",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("location", {}, "inventoryManual"),
				valueFieldPath: ["location"],
				fieldId: "location",
				width: "100px"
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
			}
		];
	}

	public routeToBack() {
		this.router.navigate([`${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualReceive}`]);
	}

	public onPrint(): void {
		this.matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printManualRecievePrint,
				filters: {
					id: this.receiveItemId
				}
			}
		});
	}

	public printManualRecievePrint = (filters: { id: number; language: number; languageName: string }) => {
		const filterPayload = { id: filters.id, lang: filters.languageName };
		return this.inventoryManualWrapperServices.getManualReceivePrint(filterPayload);
	};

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
			.updateManualReceieveNote(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.isPopoverOpen = false;
					const successMessage = this.translocoService.translate("note_updated_successfully", {}, "inventoryManual");
					this.utilityService.showSnackBarCloseLabel(successMessage);

					this.getManualreceiveById();
					this.cdr.markForCheck();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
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
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualReceive}/view/${this.receiveItemId}`
				}
			]
		});
	}
}
