import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { OR_STATUS_CLASS } from "@shared/constants/or-request-status";
import { SEVERITY_ENUM_CONFIG } from "@shared/constants/severity-config";
import { BillingModuleEnum } from "@shared/enums/billing-module.enum";
import { BillingStatusEnum } from "@shared/enums/billing-status.enum";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { ORRequestStatusEnum } from "@shared/enums/or-request.enum";
import { isNullOrUndefined } from "@shared/functions";
import { IPatientOrderRadiology } from "@shared/models/interfaces/http/IPatientOrderRadiology";

@Component({
	selector: "app-radiology-order-sheet",
	templateUrl: "./radiology-order-sheet.component.html",
	styleUrls: ["./radiology-order-sheet.component.scss"]
})
export class RadiologyOrderSheetComponent implements OnChanges {
	@Input() orders: IPatientOrderRadiology[];
	@Input() viewType: OrderTypeEnum.ONE_DAY | OrderTypeEnum.CONTINUE = OrderTypeEnum.ONE_DAY;
  @Input() module: BillingModuleEnum | null = null;
  @Input() isViewMode: boolean = false;
	@Output() deleteOrder = new EventEmitter<{ orderId: number; type: string }>();
	@Output() offMode = new EventEmitter<{ type: string; orderId: number; isOff: number }>();
	@Output() editOrder = new EventEmitter<{ orderId: number; row: any }>();
	@Input() orderDate: string;

	public displayOrders: IPatientOrderRadiology[];
	public orStatusClass = OR_STATUS_CLASS;
	public ORRequestStatusEnum = ORRequestStatusEnum;
	public priorityStatusEnum = SEVERITY_ENUM_CONFIG;

	protected readonly BillingStatusEnum = BillingStatusEnum;
  protected readonly BillingModuleEnum = BillingModuleEnum;

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["orders"]) {
			if (this.viewType === OrderTypeEnum.CONTINUE) {
				this.displayOrders = this.orders.filter(order => order?.ipd_order_type?.name === OrderTypeEnum.CONTINUE);
			} else {
				this.displayOrders = this.orders.filter(order => order?.ipd_order_type?.name === OrderTypeEnum.ONE_DAY);
				this.orders.forEach(element => {
					if (isNullOrUndefined(element?.ipd_order_type)) {
						this.displayOrders = this.orders;
					}
				});
			}
		}
	}

	onEditOrder(orderId: number, row: any) {
		this.editOrder.emit({ orderId, row });
	}

	onDeleteOrder(orderId: number, type: string) {
		this.deleteOrder.emit({ orderId, type });
	}

	onContinueModeClick(type: string, orderId: number, isOff: number) {
		if (isOff !== 1) {
			this.offMode.emit({ type, orderId, isOff });
		}
	}
}
