import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, Component, EventEmitter, Input, Output } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { formatChipset, formatLocalDateTime } from "@shared/functions";
import { WorkListOrderLabViewModel } from "@shared/models/view/order-list.view";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn, ITableRowDisabler, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { NoteViewComponent } from "../note-view/note-view.component";
import { Observable } from "rxjs";

@Component({
	selector: "app-lab-order-list",
	templateUrl: "./lab-order-list.component.html",
	styleUrls: ["./lab-order-list.component.scss"]
})
export class LabOrderListComponent implements AfterViewInit {
	@Input() workListLabOrder: WorkListOrderLabViewModel[] = [];
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};
	@Input() rowResourceSelection: SelectionModel<WorkListOrderLabViewModel>;
	@Input() selectedTest: Set<number>;
	@Input() itemType: string;
  @Input() admissionOrderView:boolean = false;
  @Input() isViewMode: boolean = false;
  @Input() message: (row: any) => string | Observable<string>;
  @Input() customColumns: ITableColumn<WorkListOrderLabViewModel>[];

	@Output() selectedTestEmit: EventEmitter<any[]> = new EventEmitter<any[]>();
	@Output() selectedAcknowledge: EventEmitter<any[]> = new EventEmitter<any[]>();

  public labRowDisabler: ITableRowDisabler = {};
	public isPopoverOpen: boolean = false;
	public selectedIndex: number;
	public patientOrderStatusEnum = PatientOrderStatusEnum;

	public columns: ITableColumn<WorkListOrderLabViewModel>[] = [];
	// TODO need to check for the Type
	public orderTypeEnum = OrderTypeEnum;

	public isLoading: boolean;

	constructor(private translocoService: TranslocoService, private matDialog: MatDialog) {}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
    this.setLabDisableRow()
	}
  setLabDisableRow(){
    this.labRowDisabler = {
      disabled: (rowData : WorkListOrderLabViewModel) => rowData.order_item_status === this.patientOrderStatusEnum.CANCELLED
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
				formatter(rowData: WorkListOrderLabViewModel, colDef) {
					if (rowData?.order_type?.name === self.orderTypeEnum.CONTINUE) {
						return `${rowData.start_date_time} to ${rowData.end_date_time}`;
					} else {
						return `${rowData.start_date_time}`;
					}
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("investigation_name", {}, "ipd"),
				fieldId: "investigationName",
				width: "30%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("child_item", {}, "ipd"),
				fieldId: "childItem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_by", {}, "ipd"),
				valueFieldPath: ["created_by_name"],
				fieldId: "orderBy"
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
			},
			{
				columnLabel: this.translocoService.selectTranslate("test", {}, "ipd"),
				fieldId: "test"
			}
		];
	}

	// rowResourceSelectionChanged(data: WorkListOrderLabViewModel[]) {
	//   this.rowResourceSelection.clear();
	//   this.rowResourceSelection.select(...data);
	//   const acknowledgeIds = this.rowResourceSelection.selected.map(item => item.order_item_id)
	//   this.selectedAcknowledge.emit(acknowledgeIds);
	// }
	rowResourceSelectionChanged(data: any[]) {
		this.rowResourceSelection.clear();
		this.rowResourceSelection.select(...data);
    this.setPayloadForRadiology();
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

	public openNote(data: WorkListOrderLabViewModel, index: number) {
		this.matDialog.open(NoteViewComponent, {
			autoFocus: false,
			width: DEFAULT_DIALOG_WIDTH,
			data: { note: data.note }
		});
	}

	public onTestChecked(isChecked: boolean, row: WorkListOrderLabViewModel) {
    const payloadItems = {
      item_type: this.itemType,
      item_id: row.order_item_id,
      lab_test_status: 1
    }
		if (isChecked) {
			this.selectedTest.add(row.order_item_id);
      payloadItems.lab_test_status = 1;
		} else if (this.selectedTest.has(row.order_item_id)) {
      payloadItems.lab_test_status = 0;
			this.selectedTest.delete(row.order_item_id);
		}
    const labTestPayload: any[] = [];
    labTestPayload.push(payloadItems);
    this.selectedTestEmit.emit(labTestPayload)
    // this.setPayloadForRadiology();
	}


	public formatChildItemData(row: WorkListOrderLabViewModel) {
		if (row?.lab_item_id.lab_group_items_obj) {
			const chipArr = row.lab_item_id.lab_group_items_obj.map(item => item.item_name_english);
			return formatChipset(chipArr ?? []);
		} else {
			return formatChipset([]);
		}
	}

	public cancelNote() {
		this.isPopoverOpen = false;
	}

	public formatLocalDateTimeFn(data: string) {
		return formatLocalDateTime(data);
	}

  private setPayloadForRadiology(){
    const selectedLabIds = [...this.selectedTest.values()];
    const acknowledgeLabIds = this.rowResourceSelection.selected.map(item => item.order_item_id);
    const testAndLabIds:Set<number> = new Set([...selectedLabIds, ...acknowledgeLabIds]);
    const labPayload:any[] = [];
    testAndLabIds.forEach(orderId => {
      const payloadItems = {
        item_type: this.itemType,
        acknowledge_status: acknowledgeLabIds.includes(orderId) ? 1 : 0,
        item_id: orderId,
        lab_test_status: selectedLabIds.includes(orderId) ? 1 : 0
      }
      labPayload.push(payloadItems);
    })
    this.selectedAcknowledge.emit(labPayload);
  }
  
}
