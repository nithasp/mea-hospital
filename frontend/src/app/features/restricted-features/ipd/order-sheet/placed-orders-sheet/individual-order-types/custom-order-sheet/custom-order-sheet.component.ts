import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";
import { OR_STATUS_CLASS } from "@shared/constants/or-request-status";
import { SEVERITY_ENUM_CONFIG } from "@shared/constants/severity-config";
import { BillingModuleEnum } from "@shared/enums/billing-module.enum";
import { BillingStatusEnum } from "@shared/enums/billing-status.enum";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { ORRequestStatusEnum } from "@shared/enums/or-request.enum";
import { IPatientOrderCustomFormInterface } from "@shared/models/forms/patient-order-custom.form";

@Component({
	selector: "app-custom-order-sheet",
	templateUrl: "./custom-order-sheet.component.html",
	styleUrls: ["./custom-order-sheet.component.scss"]
})
export class CustomOrderSheetComponent implements OnChanges {
	@Input() orders: IPatientOrderCustomFormInterface[];
	@Input() viewType: OrderTypeEnum.ONE_DAY | OrderTypeEnum.CONTINUE = OrderTypeEnum.ONE_DAY;
  @Input() module: BillingModuleEnum | null = null;
  @Input() isViewMode: boolean = false;
	@Output() deleteOrder = new EventEmitter<{ orderId: number; type: any }>();
	@Output() offMode = new EventEmitter<{ type: any; orderId: number; isOff: any }>();
	@Output() editOrder = new EventEmitter<{ orderId: number; row: any }>();
	@Input() orderDate: string;

	public displayOrders: IPatientOrderCustomFormInterface[];
	public orStatusClass = OR_STATUS_CLASS;
	public ORRequestStatusEnum = ORRequestStatusEnum;
	public priorityStatusEnum = SEVERITY_ENUM_CONFIG;
  public dateTimeFormat = DATETIME_DISPLAY_FORMAT;

	protected readonly BillingStatusEnum = BillingStatusEnum;
  protected readonly BillingModuleEnum = BillingModuleEnum;

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["orders"]) {
			if (this.viewType === OrderTypeEnum.CONTINUE) {
				this.displayOrders = this.orders.filter(order => order?.order_type?.name === OrderTypeEnum.CONTINUE);
			} else {
				this.displayOrders = this.orders.filter(order => order?.order_type?.name === OrderTypeEnum.ONE_DAY);
			}
		}
	}
	onEditOrder(orderId: number, row: any) {
		this.editOrder.emit({ orderId, row });
	}

	onDeleteOrder(orderId: number, type: any) {
		this.deleteOrder.emit({ orderId, type: "custom" });
	}

	onContinueModeClick(type: any, orderId: number, isOff: any) {
		if (isOff !== 1) {
			this.offMode.emit({ type, orderId, isOff });
		}
	}
}
