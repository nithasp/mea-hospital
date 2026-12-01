import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, Component, EventEmitter, Input, Output } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { INutritionMealList } from "@shared/models/interfaces/http/IOrderList";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn, ITableRowDisabler, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { NoteViewComponent } from "../note-view/note-view.component";
import { WorkListOrderNutritionMealViewModel } from "@shared/models/view/order-list.view";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { Observable } from "rxjs";

@Component({
	selector: "app-nutrition-order-list",
	templateUrl: "./nutrition-order-list.component.html",
	styleUrls: ["./nutrition-order-list.component.scss"]
})
export class NutritionOrderListComponent implements AfterViewInit {
	@Input() workNutritionMealOrder: WorkListOrderNutritionMealViewModel[] = [];
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};
	@Input() itemType: string;
  @Input() admissionOrderView:boolean = false;
  @Input() isViewMode: boolean = false;
  @Input() message: (row: any) => string | Observable<string>;
  @Input() customColumns: ITableColumn<WorkListOrderNutritionMealViewModel>[];

	@Input() rowResourceSelection: SelectionModel<any>;
	@Output() selectedAcknowledge: EventEmitter<any[]> = new EventEmitter<any[]>();
  public nutritionRowDisabler: ITableRowDisabler = {};

	public isLoading: boolean;
	public columns: ITableColumn<WorkListOrderNutritionMealViewModel>[] = [];
	// public selection = new SelectionModel<any>(true, []);
	public orderTypeEnum = OrderTypeEnum;
  public patientOrderStatusEnum = PatientOrderStatusEnum;

	constructor(private translocoService: TranslocoService, private matDialog: MatDialog) {}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
    this.setNutritionDisableRow()
	}

  setNutritionDisableRow(){
    this.nutritionRowDisabler = {
      disabled: (rowData :  WorkListOrderNutritionMealViewModel) => rowData.order_item_status === this.patientOrderStatusEnum.CANCELLED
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
				valueFieldPath: ["nutrition_item", "item_name_english"],
				sortable: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("meal_group", {}, "ipd"),
				fieldId: "meal_group",
				valueFieldPath: ["meal_group", "name"],
				sortable: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("meal_sub_group", {}, "ipd"),
				fieldId: "meal_sub_group",
				valueFieldPath: ["meal_sub_group", "name"],
				sortable: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_by", {}, "ipd"),
				valueFieldPath: ["created_by_name"],
				fieldId: "orderBy",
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


	rowResourceSelectionChanged(data: any[]) {
		this.rowResourceSelection.clear();
		this.rowResourceSelection.select(...data);
    this.setNutritionPayload()
	}

  private setNutritionPayload(){
    const acknowledgeNutritionIds = this.rowResourceSelection.selected.map(item => item.order_item_id);
    const nutritionPayload:any[] = [];
    acknowledgeNutritionIds.forEach(orderId => {
      const payloadItems = {
        item_type: this.itemType,
        acknowledge_status:1,
        item_id: orderId,
      }
      nutritionPayload.push(payloadItems);
    })
    this.selectedAcknowledge.emit(nutritionPayload);
  }
}
