import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_DIALOG_WIDTH, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import {
	ITableColumn,
	ITableRowDisabler,
	ITableRowSelectionFormatter
} from "@ui/tables/generic-table/model/generic-table.model";

import { NoteViewComponent } from "../note-view/note-view.component";

import { CancalProcedureItemComponent } from "./cancal-procedure-item/cancal-procedure-item.component";
import { WorkListOrderProcedureServiceViewModel } from "@shared/models/view/order-list.view";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { Observable } from "rxjs";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-procedure-service-order-list",
	templateUrl: "./procedure-service-order-list.component.html",
	styleUrls: ["./procedure-service-order-list.component.scss"]
})
export class ProcedureServiceOrderListComponent extends BaseComponent implements AfterViewInit, OnInit {
	@Input() workListServiceOrder: WorkListOrderProcedureServiceViewModel[] = [];
	@Input() itemType: string;
  @Input() admissionOrderView:boolean = false;
  @Input() isViewMode: boolean = false;
  @Input() message: (row: any) => string | Observable<string>;
  @Input() customColumns: ITableColumn<WorkListOrderProcedureServiceViewModel>[];

	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};
	@Input() rowResourceSelection: SelectionModel<WorkListOrderProcedureServiceViewModel>;
	// @Input() doneServicesList: number[] = [];
	@Input() selectedDoneStatus: number[] = [];
	@Input() selectedDone: Set<number>;

	@Output() selectedDoneEmit: EventEmitter<any[]> = new EventEmitter<any[]>();
	@Output() selectedAcknowledge: EventEmitter<any[]> = new EventEmitter<any[]>();
  @Output() reloadPatientOrder: EventEmitter<void> = new EventEmitter<void>()

	public isLoading: boolean;
	public columns: ITableColumn<WorkListOrderProcedureServiceViewModel>[] = [];
	public orderTypeEnum = OrderTypeEnum;
  public patientOrderStatusEnum = PatientOrderStatusEnum;
  public acknowledgeServicesIds:number[] = [] 
  public procedureRowDisabler:ITableRowDisabler={};

	constructor(
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private patientOrderService: PatientOrderWrapperService,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private cdf: ChangeDetectorRef
	) {
    super()
  }
  
  ngOnInit(): void {
    this.acknowledgeServicesIds =  this.rowResourceSelection?.selected.map(item => item.order_item_id);
  }

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
    this.setProcedureDisableRow();
	}
 setProcedureDisableRow(){
    this.procedureRowDisabler = {
      disabled: (rowData : WorkListOrderProcedureServiceViewModel) => rowData.order_item_status === this.patientOrderStatusEnum.CANCELLED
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
				formatter(rowData: any, colDef) {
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
				sortable: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_by", {}, "ipd"),
				valueFieldPath: ["created_by_name"],
				fieldId: "orderBy",
				sortable: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("assign_to", {}, "ipd"),
				fieldId: "assign_to",
				valueFieldPath: ["staff_name"],
				sortable: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty_du", {}, "ipd"),
				fieldId: "qty",
				valueFieldPath: ["item_quantity"],
				sortable: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("price", {}, "ipd"),
				fieldId: "price",
				valueFieldPath: ["price"],
				sortable: false,
        width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("view_note", {}, "ipd"),
				fieldId: "viewNote",
				sortable: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("done", {}, "ipd"),
				fieldId: "action",
				sortable: false,
				width: "50px"
			}
		];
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

	public openNote(data: any) {
		this.matDialog.open(NoteViewComponent, {
			autoFocus: false,
			width: DEFAULT_DIALOG_WIDTH,
			data: { note: data.note }
		});
	}


	public deleteItem(row: any) {
		const dialogRef = this.matDialog.open<CancalProcedureItemComponent>(CancalProcedureItemComponent, {
			width: DIALOG_WIDTH,
			data: {
				item_id: row.order_item_id
			}
		});
    dialogRef.componentInstance.onCancelComplete.pipe(this.pickFirstOrUntil()).subscribe(() => {
      this.reloadPatientOrder.emit(); 
		});
	}

	cancelItemByIds = (payload: any) => {
		return this.patientOrderService.cancelItemByIds(payload);
	};

	rowResourceSelectionChanged(data: WorkListOrderProcedureServiceViewModel[]) {
		this.rowResourceSelection.clear();
		this.rowResourceSelection.select(...data);
		this.setPayloadForServices()
	}

	public onDoneChecked(isChecked: boolean, row: WorkListOrderProcedureServiceViewModel) {
   const donePayload = {
    item_type: this.itemType,
    item_id: row.order_item_id,
    service_done_status:  1
   }
		if (isChecked) {
      donePayload.service_done_status = 1;
			this.selectedDone.add(row.order_item_id);
		} else if (this.selectedDone.has(row.order_item_id)) {
			this.selectedDone.delete(row.order_item_id);
      donePayload.service_done_status = 0;
		}
    const servicesTestPayload:any[] = [];  
    servicesTestPayload.push(donePayload);
    this.selectedDoneEmit.emit(servicesTestPayload)
	}

  private setPayloadForServices(){
    const selectedDoneIds = [...this.selectedDone.values()];
    const acknowledgeServicesIds = this.rowResourceSelection?.selected?.map(item => item.order_item_id);
    const testAndRadiologyIds:Set<number> = new Set([...selectedDoneIds, ...acknowledgeServicesIds]);
    const servicesPayload:any[] = [];
    testAndRadiologyIds.forEach(orderId => {
      const payloadItems = {
        item_type: this.itemType,
        acknowledge_status: acknowledgeServicesIds.includes(orderId) ? 1 : 0,
        item_id: orderId,
      }
      servicesPayload.push(payloadItems);
    })
    this.selectedAcknowledge.emit(servicesPayload);
  }
}
