import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DAYJS_DATE_FORMAT } from '@shared/constants/date-time';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { formatLocalDateTime } from '@shared/functions';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { InventoryStockBalanceWrapperServices } from '@shared/services/local-services/wrapper/inventory-stock-balance-wrapper.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-item-movement',
  templateUrl: './item-movement.component.html',
  styleUrl: './item-movement.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryStockBalance" }]
})
export class ItemMovementComponent extends BaseComponent {
  @Input() viewModelData : any;
  @Input() selectedStockDetailData : any;
  public isLoading : boolean = false;
  public itemList:any;
  public columns: any = [];
	public totalItems: number = 0;
  public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public inputDateRange = new FormControl("");
  constructor(private translocoService: TranslocoService, private stockBalanceWrapperServices: InventoryStockBalanceWrapperServices,
	private utilityService: UtilityService
  ){
	super();
  }

  ngAfterViewInit(): void {
		setTimeout(() => {
      this.setTableConfig();
      this.pageConfig.inventory_type = this.viewModelData?.inventory_type?.id;
      this.pageConfig.inventory_item_info = this.viewModelData?.inventory_item_info?.id;
      this.pageConfig.stock_overview = this.selectedStockDetailData?.id;
      this.itemMovement();
		}, TABLE_LOAD_DELAY);
	}

  public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
	}

  get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

  public setTableConfig(): void {
		this.columns = [
      {
				columnLabel: this.translocoService.selectTranslate("month", {}, "inventoryStockBalance"),
				valueFieldPath: ["month"],
				fieldId: "month",
				sortable: true,
				width: "100px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("begin_qty", {}, "inventoryStockBalance"),
				valueFieldPath: ["begin_qty"],
				fieldId: "begin_qty",
				width: "100px"
			},
      {
				columnLabel: this.translocoService.selectTranslate("in_qty", {}, "inventoryStockBalance"),
				valueFieldPath: ["in_qty"],
				fieldId: "in_qty",
				width: "100px",
			},
      {
				columnLabel: this.translocoService.selectTranslate("out_qty", {}, "inventoryStockBalance"),
				valueFieldPath: ["out_qty"],
				fieldId: "out_qty",
				width: "100px",
			},
      {
				columnLabel: this.translocoService.selectTranslate("balance_qty", {}, "inventoryStockBalance"),
				valueFieldPath: ["balance_qty"],
				fieldId: "balance_qty",
				width: "100px"
			}
		];
	}

	public itemMovement() {
		this.stockBalanceWrapperServices
			.getStockBalanceItemMovement(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.itemList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public selectedChanges(event: any) {
		if (event) {
			this.pageConfig.date = {
        type: "range",
				date_from: formatLocalDateTime(event?.begin, DAYJS_DATE_FORMAT),
				date_to: formatLocalDateTime(event?.end, DAYJS_DATE_FORMAT)
			}
			this.itemMovement();
		}
	}
}
