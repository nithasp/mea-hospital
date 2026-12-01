import { Component, EventEmitter, Input, Output, SimpleChanges } from "@angular/core";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { OR_STATUS_CLASS } from "@shared/constants/or-request-status";
import { SEVERITY_ENUM_CONFIG } from "@shared/constants/severity-config";
import { BillingModuleEnum } from "@shared/enums/billing-module.enum";
import { BillingStatusEnum } from "@shared/enums/billing-status.enum";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { ORRequestStatusEnum } from "@shared/enums/or-request.enum";
import { isNullOrUndefined } from "@shared/functions";
import { IPatientOrderProcedure } from "@shared/models/interfaces/http/IPatientOrderProcedure";

@Component({
	selector: "app-procedure-order-sheet",
	templateUrl: "./procedure-order-sheet.component.html",
	styleUrls: ["./procedure-order-sheet.component.scss"]
})
export class ProcedureOrderSheetComponent {
	@Input() orders: IPatientOrderProcedure[];
	@Input() viewType: OrderTypeEnum.ONE_DAY | OrderTypeEnum.CONTINUE = OrderTypeEnum.ONE_DAY;
  @Input() module: BillingModuleEnum | null = null;
  @Input() isViewMode: boolean = false;
	@Output() editOrder = new EventEmitter<{ orderId: number; row: any }>();
	@Output() deleteOrder = new EventEmitter<{ orderId: number; type: string }>();
	@Output() offMode = new EventEmitter<{ type: string; orderId: number; isOff: number }>();

	public displayOrders: IPatientOrderProcedure[];
	public orStatusClass = OR_STATUS_CLASS;
	public ORRequestStatusEnum = ORRequestStatusEnum;
	public priorityStatusEnum = SEVERITY_ENUM_CONFIG;
  public dateTimeFormat = DATETIME_DISPLAY_FORMAT;

	protected readonly BillingStatusEnum = BillingStatusEnum;
  protected readonly BillingModuleEnum = BillingModuleEnum;

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["orders"]) {
			if (this.viewType === OrderTypeEnum.CONTINUE) {
				this.displayOrders = this.orders.filter(order => order.order_type?.name === OrderTypeEnum.CONTINUE);
			} else {
				this.displayOrders = this.orders.filter(order => order.order_type?.name === OrderTypeEnum.ONE_DAY);
				this.orders.forEach(element => {
          if (isNullOrUndefined(element?.order_type)) {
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
