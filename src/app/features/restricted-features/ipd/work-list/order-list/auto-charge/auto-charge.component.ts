import { Component, Input } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { AutoChargeListViewModel } from "@shared/models/view/order-list.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { Observable } from "rxjs";

@Component({
	selector: "app-auto-charge",
	templateUrl: "./auto-charge.component.html",
	styleUrls: ["./auto-charge.component.scss"]
})
export class AutoChargeComponent {
	@Input() workAutoChargeOrder: AutoChargeListViewModel[] = [];
  @Input() message: (row: any) => string | Observable<string>;

	public isLoading: boolean;
	public columns: ITableColumn<AutoChargeListViewModel>[] = [];

	constructor(private translocoService: TranslocoService) {}

	ngAfterViewInit() {
		console.log("workAutoChargeOrder", this.workAutoChargeOrder);
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("order_date", {}, "ipd"),
				fieldId: "orderDate",
				// @ts-ignore
				valueFieldPath: ["order_date_time"]
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "ipd"),
				fieldId: "item_name",
				valueFieldPath: ["service_id", "item_name_english"]
			},
			{
				columnLabel: this.translocoService.selectTranslate("price", {}, "ipd"),
				fieldId: "price",
				valueFieldPath: ["charge_details"],
				pinned: "right",
				fixed: true,
				show: true
			}
		];
	}
}
