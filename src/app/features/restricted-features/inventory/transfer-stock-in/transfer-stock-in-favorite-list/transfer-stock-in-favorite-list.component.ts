import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, MODAL_HEIGHT_LG, MODAL_WIDTH_MD, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryTransferStockInFavoriteViewModel } from "@shared/models/view/inventory-transfer-stock-in-favorite.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { FavoriteCreateComponent } from "./favorite-create/favorite-create.component";
import { of } from "rxjs";
import { IChipSet } from "@ui/chips/chips.interfaces";

@Component({
  selector: 'app-transfer-stock-in-favorite-list',
  templateUrl: './transfer-stock-in-favorite-list.component.html',
  styleUrl: './transfer-stock-in-favorite-list.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryTransferStockIn" }]
})
export class TransferStockInFavoriteListComponent extends BaseComponent implements AfterViewInit, OnInit {
  @ViewChild("transfer_request_items") transferReqItemsTemplate!: TemplateRef<any>;

	public isLoading: boolean = false;
	public columns: any[] = [];
	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public favoritesList: InventoryTransferStockInFavoriteViewModel[] = [];
  public selectedTRItemsFavorites: InventoryTransferStockInFavoriteViewModel[] = [];
	public searchFormControl = new FormControl("");

	constructor(
		private translocoService: TranslocoService,
		private dialogRef: MatDialogRef<TransferStockInFavoriteListComponent>,
    private matDialog: MatDialog,
	) {
		super();
	}

  get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit(): void {
    this.getFavoritesList();
  }

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

  public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.getFavoritesList();
	}

  public getFavoritesList() {
    //this.isLoading = true;
    this.favoritesList = [
      {
				favorite_id: 1,
				favorite_name: "Amoxiclav 250 MG  50 Qty",
				transfer_request_items: [
					{
						id: 101,
						name: "Amoxiclav 250 MG x 50",
						qty: 20,
					},
				]
			},
      {
				favorite_id: 2,
				favorite_name: "Amoxiclav 250 MG  100 Qty",
				transfer_request_items: [
					{
						id: 101,
						name: "Amoxiclav 250 MG x 100",
						qty: 20,
					},
					{
						id: 102,
						name: "Amoxiclav 250 MG x 100",
						qty: 50,
					}
				]
			},
      {
				favorite_id: 3,
				favorite_name: "Amoxiclav 250 MG  200 Qty",
				transfer_request_items: [
					{
						id: 101,
						name: "Amoxiclav 250 MG x 200",
						qty: 20,
					},
					{
						id: 102,
						name: "Amoxiclav 250 MG x 200",
						qty: 50,
					},
          {
						id: 103,
						name: "Amoxiclav 250 MG x 200",
						qty: 20,
					},
					{
						id: 104,
						name: "Amoxiclav 250 MG x 200",
						qty: 50,
					}
				]
			},
    ] as any;
	}

  public formatTrItemsChips(row: any) {
		const typeList = row.transfer_request_items ?? [];
		return typeList.map((ele: { id: number; name: string }) => {
			return { id: ele.id, value: ele.name };
		}) as IChipSet[];
	}

	public tableRowClicked(data: InventoryTransferStockInFavoriteViewModel[]) {
		this.selectedTRItemsFavorites = data;
	}
  
  public createOrEditFavorite(favoriteId: number | null = null) {
		const favFormDialog = this.matDialog.open(FavoriteCreateComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_MD,
			height: MODAL_HEIGHT_LG,
			data: { favoriteId }
		});

		favFormDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					if (res) this.getFavoritesList();
				}
			});
	}

	public deleteFavorite(favoriteId: number, index: number) {
	}

  public submitSelectedFavorite(){
    this.dialogRef.close(this.selectedTRItemsFavorites);
  }

	private setTableConfig(): void {
		this.columns = [
      {
				columnLabel: this.translocoService.selectTranslate("favorite_name", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["favorite_name"],
				fieldId: "favorite_name",
				width: "20%",
				minWidth: "20%",
			},
      {
				columnLabel: this.translocoService.selectTranslate("transfer_request_items", {}, "inventoryTransferStockIn"),
				valueFieldPath: ["transfer_request_items"],
				fieldId: "transfer_request_items",
				cellTemplate: this.transferReqItemsTemplate
			},
    ];
	}
}
