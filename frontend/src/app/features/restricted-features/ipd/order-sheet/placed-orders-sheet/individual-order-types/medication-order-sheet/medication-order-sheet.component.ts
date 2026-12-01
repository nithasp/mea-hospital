import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { OR_STATUS_CLASS } from '@shared/constants/or-request-status';
import { BillingModuleEnum } from '@shared/enums/billing-module.enum';
import { BillingStatusEnum } from '@shared/enums/billing-status.enum';
import { OrderTypeEnum } from '@shared/enums/ipd-order-sheet.enm';
import { ORRequestStatusEnum } from '@shared/enums/or-request.enum';
import { isNullOrUndefined } from '@shared/functions';
import { IPatientOrderMedication } from '@shared/models/interfaces/http/IPatientOrderMedication';
import { PatientOrderMedicationViewModel } from '@shared/models/view/patient-order-medication.view';

@Component({
  selector: 'app-medication-order-sheet',
  templateUrl: './medication-order-sheet.component.html',
  styleUrls: ['./medication-order-sheet.component.scss']
})
export class MedicationOrderSheetComponent implements OnChanges {
	@Input() orders: IPatientOrderMedication[]; //PatientOrderMedicationViewModel[]
  @Input() viewType: OrderTypeEnum.ONE_DAY | OrderTypeEnum.CONTINUE =  OrderTypeEnum.ONE_DAY;
  @Input() module: BillingModuleEnum | null = null;
  @Input() isViewMode: boolean = false;
  @Output() editOrder = new EventEmitter<{ orderId: number, row: any }>();
  @Output() deleteOrder = new EventEmitter<{ orderId: number, type: string }>();
  @Output() offMode =  new EventEmitter<{ type: string, orderId: number, isOff: number }>();

	public displayOrders: IPatientOrderMedication[]; //PatientOrderMedicationViewModel[]
  public orStatusClass = OR_STATUS_CLASS;
  public ORRequestStatusEnum = ORRequestStatusEnum;
  public orderTypeEnum =OrderTypeEnum

	protected readonly BillingStatusEnum = BillingStatusEnum;
  protected readonly BillingModuleEnum = BillingModuleEnum;

	ngOnChanges(changes: SimpleChanges): void {    
		if(changes["orders"]) {
			if (this.viewType === OrderTypeEnum.CONTINUE) {
        this.displayOrders = this.orders.filter(order => order?.ipd_order_type?.name === OrderTypeEnum.CONTINUE);        
      } else {
        this.displayOrders = this.orders.filter(order => order?.ipd_order_type?.name === OrderTypeEnum.ONE_DAY || order?.ipd_order_type?.name === OrderTypeEnum.STATS || order?.ipd_order_type?.name === OrderTypeEnum.HOME_MED);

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
