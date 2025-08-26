import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, Component, EventEmitter, Input, Output } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { WorkListOrderSupplyViewModel } from "@shared/models/view/order-list.view";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn, ITableRowDisabler, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { NoteViewComponent } from "../note-view/note-view.component";
import { Observable } from "rxjs";

@Component({
	selector: "app-supply-order-list",
	templateUrl: "./supply-order-list.component.html",
	styleUrls: ["./supply-order-list.component.scss"]
})
export class SupplyOrderListComponent implements AfterViewInit {
	@Input() workListSupplyOrder: WorkListOrderSupplyViewModel[] = [];
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};
	@Input() selectedRadiologyTest: number[] = [];
	@Input() rowResourceSelection: SelectionModel<WorkListOrderSupplyViewModel>;

	@Output() selectedAcknowledge: EventEmitter<any[]> = new EventEmitter<any[]>();
	@Input() itemType: string;
  @Input() admissionOrderView:boolean = false;
  @Input() isViewMode: boolean = false;
  @Input() message: (row: any) => string | Observable<string>;
  @Input() customColumns: ITableColumn<WorkListOrderSupplyViewModel>[];

  public supplyRowDisabler:ITableRowDisabler={};
	public isLoading: boolean;
	public columns: ITableColumn<WorkListOrderSupplyViewModel>[] = [];
	public orderTypeEnum = OrderTypeEnum;
	public patientOrderStatusEnum = PatientOrderStatusEnum;

	constructor(private translocoService: TranslocoService, private matDialog: MatDialog) {}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
    this.setSupplyDisableRow();
	}

  setSupplyDisableRow(){
    this.supplyRowDisabler = {
      disabled: (rowData : WorkListOrderSupplyViewModel) => rowData.order_item_status === this.patientOrderStatusEnum.CANCELLED
    }
  }

	private setTableConfig() {
		const self = this;
		this.columns = this.customColumns ?? [
			{
				columnLabel: this.translocoService.selectTranslate("order_date", {}, "ipd"),
				valueFieldPath: ["created_at"],
				fieldId: "orderDate"
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_type", {}, "ipd"),
				valueFieldPath: ["order_type", "name"],
				fieldId: "orderType"
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date_end_date", {}, "ipd"),
				valueFieldPath: ["start_date_time"],
				fieldId: "startDateTime",
				formatter(rowData: WorkListOrderSupplyViewModel, colDef) {
					if (rowData?.order_type?.name === self.orderTypeEnum.CONTINUE) {
						return `${rowData.start_date_time} to ${rowData.end_date_time}`;
					} else {
						return `${rowData.start_date_time}`;
					}
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "ipd"),
				fieldId: "item_name",
				width: "30%",
				disabled: true
			},

			{
				columnLabel: this.translocoService.selectTranslate("order_by", {}, "ipd"),
				valueFieldPath: ["created_by_name"],
				fieldId: "orderBy",
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("outlet", {}, "ipd"),
				valueFieldPath: ["outlet", "outlet_id"],
				fieldId: "outlet",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty_du", {}, "ipd"),
				valueFieldPath: ["supply_quantity"],
				fieldId: "qtu",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("price", {}, "ipd"),
				fieldId: "price",
				valueFieldPath: ["price"],
        width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("view_note", {}, "ipd"),
				fieldId: "viewNote"
			}
		];
	}
	rowResourceSelectionChanged(data: any[]) {
		this.rowResourceSelection.clear();
		this.rowResourceSelection.select(...data);
    this.setSupplyPayload()
	}

	public getStatus(status: string): Status {
		switch (status) {
			case this.orderTypeEnum.CONTINUE:
				return StatusEnum.purple;
			case this.orderTypeEnum.ONE_DAY:
				return StatusEnum.cyan;
			case this.orderTypeEnum.STATS:
				return StatusEnum.error;
			case this.orderTypeEnum.HOME_MED:
				return StatusEnum.danger;
			default:
				return StatusEnum.none;
		}
	}

	public openNote(data: WorkListOrderSupplyViewModel) {
		this.matDialog.open(NoteViewComponent, {
			autoFocus: false,
			width: DEFAULT_DIALOG_WIDTH,
			data: { note: data.note }
		});
	}


  private setSupplyPayload() {
    const acknowledgeSupplyIds = this.rowResourceSelection.selected.map(item => item.order_item_id);
    const supplyPayload:any[] = [];
    acknowledgeSupplyIds.forEach(orderId => {
      const payloadItems = {
        item_type: this.itemType,
        acknowledge_status:  1,
        item_id: orderId,
      }
      supplyPayload.push(payloadItems);
    })
    this.selectedAcknowledge.emit(supplyPayload);

  }

} 
