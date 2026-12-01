import { SelectionModel } from "@angular/cdk/collections";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { ICustomList } from "@shared/models/interfaces/http/IOrderList";
import { WorkListCustomViewModel } from "@shared/models/view/order-list.view";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn, ITableRowDisabler, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { NoteViewComponent } from "../note-view/note-view.component";
import { MatDialog } from "@angular/material/dialog";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { Observable } from "rxjs";

@Component({
	selector: "app-custom-order-list",
	templateUrl: "./custom-order-list.component.html",
	styleUrls: ["./custom-order-list.component.scss"]
})
export class CustomOrderListComponent {
	@Input() workCustomOrder: WorkListCustomViewModel[] = [];
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};
	@Input() rowResourceSelection: SelectionModel<WorkListCustomViewModel>;
	@Input() itemType: string;
  @Input() admissionOrderView:boolean = false;
  @Input() isViewMode: boolean = false;
  @Input() message: (row: any) => string | Observable<string>;
  @Input() customColumns: ITableColumn<WorkListCustomViewModel>[];

  public customRowDisabler:ITableRowDisabler={};
	public isLoading: boolean;
	public columns: ITableColumn<WorkListCustomViewModel>[] = [];
  public orderTypeEnum = OrderTypeEnum;
  public patientOrderStatusEnum = PatientOrderStatusEnum;

	@Output() selectedAcknowledge: EventEmitter<any[]> = new EventEmitter<any[]>();
	constructor(private translocoService: TranslocoService, private matDialog: MatDialog) {}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
    this.setCustomDisableRow();
	}

  setCustomDisableRow(){
    this.customRowDisabler = {
      disabled: (rowData : WorkListCustomViewModel) => rowData.order_item_status === this.patientOrderStatusEnum.CANCELLED
    }
  }

	private setTableConfig() {
    const self = this;
		this.columns = this.customColumns ?? [
			{
				columnLabel: this.translocoService.selectTranslate("order_date", {}, "ipd"),
        valueFieldPath: ['created_at'],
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
				formatter(rowData: any, colDef) {
					if (rowData?.order_type?.name === self.orderTypeEnum.CONTINUE) {
						return `${rowData.start_date_time} to ${rowData.end_date_time}`;
					} else {
						return `${rowData.start_date_time}`;
					}
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("speacial_request", {}, "ipd"),
				fieldId: "special_request"
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_by", {}, "ipd"),
				valueFieldPath: ["created_by_name"],
				fieldId: "orderBy"
			},
			{
				columnLabel: this.translocoService.selectTranslate("assign_to", {}, "ipd"),
				fieldId: "assign_to",
				valueFieldPath: ["staff_name"]
			},
			{
				columnLabel: this.translocoService.selectTranslate("view_note", {}, "ipd"),
				fieldId: "viewNote"
			}
		];
	}

	rowResourceSelectionChanged(data: WorkListCustomViewModel[]) {
		this.rowResourceSelection.clear();
		this.rowResourceSelection.select(...data);
		this.setCustomPayload();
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

  public openNote(data: WorkListCustomViewModel) {
		this.matDialog.open(NoteViewComponent, {
			autoFocus: false,
			width: DEFAULT_DIALOG_WIDTH,
			data: { note: data.note }
		});
	}

  private setCustomPayload(){
    const acknowledgeCustomIds = this.rowResourceSelection.selected.map(item => item.order_item_id);
    const customPayload:any[] = [];
    acknowledgeCustomIds.forEach(orderId => {
      const payloadItems = {
        item_type: this.itemType,
        acknowledge_status:1,
        item_id: orderId,
      }
      customPayload.push(payloadItems);
    })
    this.selectedAcknowledge.emit(customPayload);
    console.log(customPayload)
  }
}
