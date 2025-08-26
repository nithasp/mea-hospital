import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, Component, EventEmitter, Input, Output } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { WorkListOrderRadiologyViewModel } from "@shared/models/view/order-list.view";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn, ITableRowDisabler, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { NoteViewComponent } from "../note-view/note-view.component";
import { Observable } from "rxjs";

@Component({
	selector: "app-radiology-order-list",
	templateUrl: "./radiology-order-list.component.html",
	styleUrls: ["./radiology-order-list.component.scss"]
})
export class RadiologyOrderListComponent implements AfterViewInit {
	@Input() workListRadiologyOrder: WorkListOrderRadiologyViewModel[] = [];
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};
	@Input() selectedRadiologyTest: number[] = [];
	@Input() rowResourceSelection: SelectionModel<WorkListOrderRadiologyViewModel>;
	@Input() selectedTest: Set<number>;
	@Input() itemType: string;
  @Input() admissionOrderView:boolean = false;
  @Input() isViewMode: boolean = false;
  @Input() message: (row: any) => string | Observable<string>;
  @Input() customColumns: ITableColumn<WorkListOrderRadiologyViewModel>[];

	@Output() selectedTestEmit: EventEmitter<any[]> = new EventEmitter<any[]>();
	@Output() selectedAcknowledge: EventEmitter<any[]> = new EventEmitter<any[]>();

  public radiologyRowDisabler:ITableRowDisabler={};
	public isLoading: boolean;
	public columns: ITableColumn<WorkListOrderRadiologyViewModel>[] = [];
	public orderTypeEnum = OrderTypeEnum;
	public patientOrderStatusEnum = PatientOrderStatusEnum;

	constructor(private translocoService: TranslocoService, private matDialog: MatDialog) {}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
    this.setRadiologyDisableRow();
	}
  setRadiologyDisableRow(){
    this.radiologyRowDisabler = {
      disabled: (rowData : WorkListOrderRadiologyViewModel) => rowData.order_item_status === this.patientOrderStatusEnum.CANCELLED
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
				formatter(rowData: WorkListOrderRadiologyViewModel, colDef) {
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
				width: "30%",
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("modality", {}, "ipd"),
				fieldId: "modality",
				valueFieldPath: ["modality", "modality_name"]
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_by", {}, "ipd"),
				valueFieldPath: ["created_by_name"],
				fieldId: "orderBy",
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("price", {}, "ipd"),
				fieldId: "price",
				valueFieldPath: ["price"],
        width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("view_note", {}, "ipd"),
				fieldId: "viewNote",
			},
			{
				columnLabel: this.translocoService.selectTranslate("test", {}, "ipd"),
				fieldId: "test"
			}
		];
	}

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


	public openNote(data: WorkListOrderRadiologyViewModel) {
		this.matDialog.open(NoteViewComponent, {
			autoFocus: false,
			width: DEFAULT_DIALOG_WIDTH,
			data: { note: data.note }
		});
	}

	public onTestChecked(isChecked: boolean, row: WorkListOrderRadiologyViewModel) {
    const testPayload = {
      item_type: this.itemType,
      item_id: row.order_item_id,
      radiology_test_status:  1
    }
		if (isChecked) {
      testPayload.radiology_test_status = 1;
			this.selectedTest.add(row.order_item_id);
		} else if (this.selectedTest.has(row.order_item_id)) {
			this.selectedTest.delete(row.order_item_id);
      testPayload.radiology_test_status = 0;
		}
    const radiologyTestPayload:any[] = [];  
    radiologyTestPayload.push(testPayload);
    this.selectedTestEmit.emit(radiologyTestPayload)

	}

	public formatLocalDateTimeFn(data: string) {
		return formatLocalDateTime(data);
	}

  private setPayloadForRadiology(){
    const acknowledgeRadiologyIds = this.rowResourceSelection.selected.map(item => item.order_item_id);
    const testAndRadiologyIds:Set<number> = new Set([...acknowledgeRadiologyIds]);
    const radiologyPayload:any[] = [];
    testAndRadiologyIds.forEach(orderId => {
      const payloadItems = {
        item_type: this.itemType,
        acknowledge_status: acknowledgeRadiologyIds.includes(orderId) ? 1 : 0,
        item_id: orderId,
      }
      radiologyPayload.push(payloadItems);
    })
    this.selectedAcknowledge.emit(radiologyPayload);
  }
}
