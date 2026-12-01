import { Component, Inject, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import {
	InventoryTransferStockInFavoriteForm,
	InventoryTransferStockInFavoriteFormModel
} from "@shared/models/forms/inventory-transfer-stock-in-favorite.form";
import { TransferRequestItemForm } from "@shared/models/forms/inventory-transfer-stock-in.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IInventoryMasterStockOverviewFilters } from "@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters";
import { InventoryTransferStockInFavoritePayload } from "@shared/models/payload/inventory-transfer-stock-in-favorite.payload";
import { InventoryTransferStockInFavoriteViewModel } from "@shared/models/view/inventory-transfer-stock-in-favorite.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { of } from "rxjs";

@Component({
	selector: "app-favorite-create",
	templateUrl: "./favorite-create.component.html",
	styleUrl: "./favorite-create.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryTransferStockIn" }]
})
export class FavoriteCreateComponent extends BaseComponent implements OnInit {
	@ViewChild("id") idTemplate!: TemplateRef<any>;
	@ViewChild("item_name") itemNameTemplate!: TemplateRef<any>;
	@ViewChild("required_qty") reqQtyTemplate!: TemplateRef<any>;
	@ViewChild("delete_row") deleteTemplate!: TemplateRef<any>;

	public isLoading: boolean = false;
	public isGetByLoading: boolean = false;
	public isSaving: boolean = false;
	public columns: any[] = [];
	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public favoritesList: InventoryTransferStockInFavoriteViewModel[] = [];

	public trStockInFavoriteForm: FormGroup<InventoryTransferStockInFavoriteForm>;
	public favoriteItems: InventoryTransferStockInFavoriteViewModel;
	public resetCreateOrder: boolean = false;
	public mode: "add" | "edit" = "add";
	public itemNameFilter: IInventoryMasterStockOverviewFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "stock_id, stock_name",
		is_active: 1
	};

	constructor(
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private fb: FormBuilder,
		private dialogRef: MatDialogRef<FavoriteCreateComponent>,
		private matDialog: MatDialog,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			favoriteId: number | null;
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.initializeForm();
		this.fetchFavoriteById();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	public itemNameListApi = (filters: IInventoryMasterStockOverviewFilters) => {
		return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filters);
	};

	public onItemNameValueChanged(data: any, index: number) {}

	get isEdit(): boolean {
		return !!this.data.favoriteId;
	}

	get totalOrderCount(): number {
		return 1;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	get rowsData(): FormArray<FormGroup<TransferRequestItemForm>> {
		return this.trStockInFavoriteForm.controls.transfer_request_items as FormArray;
	}

	public initializeForm() {
		this.trStockInFavoriteForm = this.fb.group(new InventoryTransferStockInFavoriteForm());
		this.addRow();
	}

	public fetchFavoriteById() {
		if (!this.data.favoriteId) return;
	}

	public addRow() {
		this.rowsData.push(this.fb.group<TransferRequestItemForm>(new TransferRequestItemForm()));
	}

	public removeRow(index: number, item_id: number) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					deleteActionCallback: () => this.actionCallBack(index),
					successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {}
			});
	}

	private actionCallBack(index: number) {
		this.rowsData.removeAt(index);
		return of({});
	}

	public routeToBack(shouldReload: boolean = false) {
		this.dialogRef.close(shouldReload);
	}

	public saveFavoriteItems() {
		if (this.trStockInFavoriteForm.invalid) {
			this.trStockInFavoriteForm.markAllAsTouched();
			this.utilityService.scrollToError();
			return;
		}

		this.isSaving = true;

		const payload = InventoryTransferStockInFavoritePayload.mapFromFormModel(
			this.trStockInFavoriteForm.getRawValue() as any
		);

		if (this.isEdit) {
			this.editFavorite(payload);
		} else {
			this.createFavorite(payload);
		}
	}

	private createFavorite(payload: InventoryTransferStockInFavoritePayload) {}

	private editFavorite(payload: InventoryTransferStockInFavoritePayload) {}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("#"),
				valueFieldPath: ["id"],
				fieldId: "id",
				cellTemplate: this.idTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_name", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["item_name"],
				fieldId: "item_name",
				width: "55%",
				cellTemplate: this.itemNameTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("inventory_type", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["inventory_type"],
				fieldId: "inventory_type",
				width: "20%",
				formatter(rowData: FormGroup<TransferRequestItemForm>) {
					return "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("required_qty", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["required_qty"],
				fieldId: "required_qty",
				width: "20%",
				cellTemplate: this.reqQtyTemplate
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "delete_row",
				cellTemplate: this.deleteTemplate
			}
		];
	}
}
