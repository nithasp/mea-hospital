import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, Component, EventEmitter, Input, Output } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PatientOrderStatusEnum } from "@shared/enums/patient-order-status.enum";
import { OPDPharmacyStatusEnum } from "@shared/enums/phamracy-opd.enum";
import { WorkListOrderMedicationViewModel } from "@shared/models/view/order-list.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn, ITableRowDisabler, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { NoteViewComponent } from "../note-view/note-view.component";
import { Observable } from "rxjs";

@Component({
	selector: "app-medication-order-list",
	templateUrl: "./medication-order-list.component.html",
	styleUrls: ["./medication-order-list.component.scss"]
})
export class MedicationOrderListComponent implements AfterViewInit {
	@Input() workListMedicationOrder: WorkListOrderMedicationViewModel[] = [];
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};
	@Input() rowResourceSelection: SelectionModel<WorkListOrderMedicationViewModel>;
	@Input() itemType: string;
  @Input() admissionOrderView:boolean = false;
  @Input() isViewMode: boolean = false;
  @Input() message: (row: any) => string | Observable<string>;
  @Input() customColumns: ITableColumn<WorkListOrderMedicationViewModel>[];

	@Output() emitCheckIn: EventEmitter<WorkListOrderMedicationViewModel> =
		new EventEmitter<WorkListOrderMedicationViewModel>();
	@Output() selectedAcknowledge: EventEmitter<any[]> = new EventEmitter<any[]>();

	public isLoading: boolean;
	public columns: ITableColumn<WorkListOrderMedicationViewModel>[] = [];
	// TODO need to check for the Type
	public orderTypeEnum = OrderTypeEnum;
	public patientOrderStatusEnum = PatientOrderStatusEnum;
	public OPDPharmacyStatusEnum = OPDPharmacyStatusEnum;
  public medicationRowDisabler: ITableRowDisabler = {};
	constructor(private translocoService: TranslocoService, private matDialog: MatDialog) {}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);

    this.setMedicationDisableRow()
	}
  setMedicationDisableRow(){
    this.medicationRowDisabler = {
      disabled: (rowData : WorkListOrderMedicationViewModel) => rowData.pharmacy_status?.name === this.OPDPharmacyStatusEnum.CANCELED
    }
  }
  

	private setTableConfig() {
		const self = this;
		this.columns = this.customColumns ?? [
			{
				columnLabel: this.translocoService.selectTranslate("order_date", {}, "ipd"),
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
				formatter(rowData: WorkListOrderMedicationViewModel, colDef) {
					if (rowData?.order_type?.name === self.orderTypeEnum.CONTINUE) {
						return `${rowData.start_date_time} to ${rowData.end_date_time}`;
					} else {
						return `${rowData.start_date_time}`;
					}
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name", {}, "ipd"),
				fieldId: "itemName"
			},
			{
				columnLabel: this.translocoService.selectTranslate("prescription", {}, "ipd"),
				fieldId: "prescription"
			},
			{
				columnLabel: this.translocoService.selectTranslate("order_by", {}, "ipd"),
				fieldId: "orderBy",
			},
			{
				columnLabel: this.translocoService.selectTranslate("view_note", {}, "ipd"),
				fieldId: "viewNote"
			},
			{
				columnLabel: this.translocoService.selectTranslate("qty_du", {}, "ipd"),
				fieldId: "quantity"
			},
			{
				columnLabel: this.translocoService.selectTranslate("price", {}, "ipd"),
				fieldId: "price",
				valueFieldPath: ["price"],
        width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("check_in", {}, "ipd"),
				fieldId: "checkIn"
			},
			{
				columnLabel: this.translocoService.selectTranslate("check_in_by", {}, "ipd"),
				fieldId: "checkedInBy",
				valueFieldPath: ["check_in_staff_name"]
			}
		];
	}

	// rowResourceSelectionChanged(data: WorkListOrderMedicationViewModel[]) {
	//   this.rowResourceSelection.clear();
	//   this.rowResourceSelection.select(...data);
	//   const acknowledgeIds = this.rowResourceSelection.selected.map(item => item.order_item_id)
	//   this.selectedAcknowledge.emit(acknowledgeIds);
	// }
	rowResourceSelectionChanged(data: any[]) {
		this.rowResourceSelection.clear();
		this.rowResourceSelection.select(...data);
		this.setMedicationPayload();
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

	public openNote(data: WorkListOrderMedicationViewModel) {
		this.matDialog.open(NoteViewComponent, {
			autoFocus: false,
			width: DEFAULT_DIALOG_WIDTH,
			data: { note: data.note }
		});
	}

	public formattedPrescriptionTemplate(data: WorkListOrderMedicationViewModel): IChipSet[] {
		const chipArr = data.prescription_item?.map(prescription => {
			return `${prescription.route_action_id.action_name ?? ""} ${prescription?.conditions[0]?.condition ?? "/"}
                ${prescription.prescription_quantity ?? ""} ${prescription?.conditions[1]?.condition ?? "/"}
                ${prescription.frequency_id.frequency_name ?? ""}
               `;
		});
		const templateArray: IChipSet[] = [];
		chipArr?.map(item => {
			templateArray.push({
				id: item.toString(),
				value: item
			});
		});
		return templateArray;
	}

	public checkMedicationTemplated(row: WorkListOrderMedicationViewModel) {
		this.emitCheckIn.emit(row);
	}

  private setMedicationPayload(){
    const acknowledgeMedicationIds = this.rowResourceSelection.selected.map(item => item.order_item_id);
    const medicationPayload:any[] = [];
    acknowledgeMedicationIds.forEach(orderId => {
      const payloadItems = {
        item_type: this.itemType,
        acknowledge_status:1,
        item_id: orderId,
      }
      medicationPayload.push(payloadItems);
    })
    this.selectedAcknowledge.emit(medicationPayload);
  }

}
